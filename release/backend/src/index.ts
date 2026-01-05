import { WorkerEntrypoint } from 'cloudflare:workers';
import { EmailService } from './services/email';

interface Env {
  DB: D1Database;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const method = request.method;
    const userId = request.headers.get('X-Encrypted-Yw-ID');
    const isLogin = request.headers.get('X-Is-Login') === '1';

    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Encrypted-Yw-ID, X-Is-Login, X-Project-Id, X-Yw-Env',
    };

    if (method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // API Routes
      if (url.pathname.startsWith('/api')) {
        
        // User Profile & Sync
        if (url.pathname === '/api/users/me') {
          if (!userId) return new Response('Unauthorized', { status: 401, headers: corsHeaders });
          
          if (method === 'GET') {
            // Try to find user
            let user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
            
            // If not found, create it (Sync)
            if (!user) {
              // We don't have name/email from headers, so we create a placeholder
              // The frontend should send a POST to update profile with name/email if available
              await env.DB.prepare('INSERT INTO users (id, role) VALUES (?, ?)')
                .bind(userId, 'client')
                .run();
              user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
            }
            return Response.json(user, { headers: corsHeaders });
          }
          
          if (method === 'POST') {
            const body = await request.json() as any;
            await env.DB.prepare(`
              UPDATE users 
              SET name = ?, email = ?, phone_number = ?, location = ?, avatar = ?
              WHERE id = ?
            `).bind(body.name, body.email, body.phone_number, body.location, body.avatar, userId).run();
            
            const updatedUser = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
            return Response.json(updatedUser, { headers: corsHeaders });
          }
        }

        // Notifications
        if (url.pathname === '/api/notifications') {
          if (!userId) return new Response('Unauthorized', { status: 401, headers: corsHeaders });

          if (method === 'GET') {
            const { results } = await env.DB.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').bind(userId).all();
            return Response.json(results, { headers: corsHeaders });
          }
        }

        if (url.pathname.match(/\/api\/notifications\/[\w-]+\/read/)) {
           const id = url.pathname.split('/')[3];
           if (method === 'PATCH') {
             await env.DB.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').bind(id, userId).run();
             return Response.json({ success: true }, { headers: corsHeaders });
           }
        }

        // File Upload (Presigned URL)
        if (url.pathname === '/api/upload-url') {
          if (!userId) return new Response('Unauthorized', { status: 401, headers: corsHeaders });
          if (method === 'POST') {
            const body = await request.json() as any;
            const filename = body.filename;
            // Sanitize filename
            const safeFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
            const key = `uploads/${userId}/${Date.now()}-${safeFilename}`;
            
            // Call storage service
            const response = await fetch('https://storage.youware.me/presign/upload', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ key })
            });
            
            const data = await response.json();
            return Response.json({ ...data, file_path: key }, { headers: corsHeaders });
          }
        }

        // Requests
        if (url.pathname === '/api/requests') {
          if (!userId) return new Response('Unauthorized', { status: 401, headers: corsHeaders });

          if (method === 'GET') {
            const user = await env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(userId).first();
            const role = user?.role || 'client';

            // Query Params
            const search = url.searchParams.get('search');
            const status = url.searchParams.get('status');
            const priority = url.searchParams.get('priority');
            const startDate = url.searchParams.get('startDate');
            const endDate = url.searchParams.get('endDate');

            let query = `
              SELECT r.*, u.name as requestor_name 
              FROM requests r 
              LEFT JOIN users u ON r.user_id = u.id
              WHERE 1=1
            `;
            let params: any[] = [];

            if (role === 'client') {
              query += ' AND r.user_id = ?';
              params.push(userId);
            } else if (role === 'technician') {
              query += ' AND r.technician_id = ?';
              params.push(userId);
            }
            // Admin sees all

            // Filters
            if (search) {
              query += ' AND (r.title LIKE ? OR r.description LIKE ? OR r.id LIKE ? OR u.name LIKE ?)';
              const term = `%${search}%`;
              params.push(term, term, term, term);
            }
            if (status && status !== 'all') {
              query += ' AND r.status = ?';
              params.push(status);
            }
            if (priority && priority !== 'all') {
              query += ' AND r.priority = ?';
              params.push(priority);
            }
            if (startDate) {
              query += ' AND r.created_at >= ?';
              params.push(startDate);
            }
            if (endDate) {
              // Assuming endDate is YYYY-MM-DD, we want to include the whole day
              query += ' AND r.created_at <= ?';
              params.push(endDate + ' 23:59:59');
            }

            query += ' ORDER BY r.created_at DESC';
            const { results } = await env.DB.prepare(query).bind(...params).all();

            // Fetch media for these requests
            // Optimization: Fetch all media for these request IDs
            const requestIds = results.map((r: any) => r.id);
            let mediaMap: Record<string, { images: string[], videos: string[] }> = {};
            
            if (requestIds.length > 0) {
              const placeholders = requestIds.map(() => '?').join(',');
              const { results: mediaResults } = await env.DB.prepare(`SELECT * FROM request_media WHERE request_id IN (${placeholders})`).bind(...requestIds).all();
              
              mediaResults.forEach((m: any) => {
                if (!mediaMap[m.request_id]) {
                  mediaMap[m.request_id] = { images: [], videos: [] };
                }
                if (m.type === 'image') mediaMap[m.request_id].images.push(m.url);
                if (m.type === 'video') mediaMap[m.request_id].videos.push(m.url);
              });
            }

            const mappedResults = results.map((r: any) => ({
              id: r.id,
              userId: r.user_id,
              title: r.title,
              description: r.description,
              status: r.status,
              priority: r.priority,
              location: r.location,
              contactPhone: r.contact_phone,
              contactEmail: r.contact_email,
              preferredServiceTime: r.preferred_time,
              proposedServiceTime: r.proposed_time,
              isTimeConfirmed: !!r.is_time_confirmed,
              clientSignOff: !!r.client_sign_off,
              completionNotes: r.completion_notes,
              technicianNotes: r.technician_notes,
              technicianId: r.technician_id,
              requestorName: r.requestor_name,
              createdAt: r.created_at,
              updatedAt: r.updated_at,
              images: mediaMap[r.id]?.images || [],
              videos: mediaMap[r.id]?.videos || []
            }));

            return Response.json(mappedResults, { headers: corsHeaders });
          }

          if (method === 'POST') {
            const body = await request.json() as any;
            const id = crypto.randomUUID();
            
            await env.DB.prepare(`
              INSERT INTO requests (id, user_id, title, description, status, priority, location, contact_phone, contact_email, preferred_time)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).bind(
              id, userId, body.title, body.description, 'pending', body.priority, 
              body.location, body.contactPhone || body.contact_phone, body.contactEmail || body.contact_email, body.preferredServiceTime || body.preferred_time
            ).run();

            // Handle media
            if (body.images && Array.isArray(body.images)) {
              const stmt = env.DB.prepare('INSERT INTO request_media (request_id, type, url, status) VALUES (?, ?, ?, ?)');
              await env.DB.batch(body.images.map((url: string) => stmt.bind(id, 'image', url, 'completed')));
            }
            if (body.videos && Array.isArray(body.videos)) {
              const stmt = env.DB.prepare('INSERT INTO request_media (request_id, type, url, status) VALUES (?, ?, ?, ?)');
              await env.DB.batch(body.videos.map((url: string) => stmt.bind(id, 'video', url, 'pending')));

              // Simulate Transcoding
              ctx.waitUntil((async () => {
                 await new Promise(r => setTimeout(r, 5000));
                 await env.DB.prepare("UPDATE request_media SET status = 'completed', transcoded_url = url WHERE request_id = ? AND type = 'video'").bind(id).run();
              })());
            }

            const newRequest = await env.DB.prepare('SELECT * FROM requests WHERE id = ?').bind(id).first();
            
            // Map response
            const mappedRequest = {
              id: newRequest.id,
              userId: newRequest.user_id,
              title: newRequest.title,
              description: newRequest.description,
              status: newRequest.status,
              priority: newRequest.priority,
              location: newRequest.location,
              contactPhone: newRequest.contact_phone,
              contactEmail: newRequest.contact_email,
              preferredServiceTime: newRequest.preferred_time,
              createdAt: newRequest.created_at,
              updatedAt: newRequest.updated_at,
              images: body.images || [],
              videos: body.videos || []
            };

            // Send Email Notification
            if (mappedRequest.contactEmail) {
              const emailService = new EmailService(env.RESEND_API_KEY || '', env.EMAIL_FROM);
              ctx.waitUntil(emailService.send({
                to: mappedRequest.contactEmail,
                subject: `Request Received: ${mappedRequest.title}`,
                html: `<p>Hi,</p><p>We received your request: <strong>${mappedRequest.title}</strong>.</p><p>We will get back to you shortly.</p>`
              }));
            }

            // Create Notification
            const notifId = crypto.randomUUID();
            await env.DB.prepare("INSERT INTO notifications (id, user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?, ?)").bind(notifId, userId, 'Request Created', `Your request "${body.title}" has been created successfully.`, 'success', `/requests/${id}`).run();

            return Response.json(mappedRequest, { headers: corsHeaders });
          }
        }

        // Single Request
        if (url.pathname.match(/\/api\/requests\/[\w-]+/)) {
          const id = url.pathname.split('/').pop();
          
          if (method === 'GET') {
            const request = await env.DB.prepare(`
              SELECT r.*, u.name as requestor_name 
              FROM requests r 
              LEFT JOIN users u ON r.user_id = u.id
              WHERE r.id = ?
            `).bind(id).first();
            
            if (!request) return new Response('Not Found', { status: 404, headers: corsHeaders });
            
            const { results: media } = await env.DB.prepare('SELECT * FROM request_media WHERE request_id = ?').bind(id).all();
            
            // Generate presigned download URLs for media
            const mediaWithUrls = await Promise.all(media.map(async (m: any) => {
              if (m.url.startsWith('http') && !m.url.includes('r2.cloudflarestorage')) return m;
              
              try {
                const response = await fetch('https://storage.youware.me/presign/download', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ key: m.url })
                });
                const data = await response.json() as any;
                return { ...m, signedUrl: data.url };
              } catch (e) {
                return m;
              }
            }));

            const mappedRequest = {
              id: request.id,
              userId: request.user_id,
              title: request.title,
              description: request.description,
              status: request.status,
              priority: request.priority,
              location: request.location,
              contactPhone: request.contact_phone,
              contactEmail: request.contact_email,
              preferredServiceTime: request.preferred_time,
              proposedServiceTime: request.proposed_time,
              isTimeConfirmed: !!request.is_time_confirmed,
              clientSignOff: !!request.client_sign_off,
              completionNotes: request.completion_notes,
              technicianNotes: request.technician_notes,
              technicianId: request.technician_id,
              requestorName: request.requestor_name,
              createdAt: request.created_at,
              updatedAt: request.updated_at,
              images: mediaWithUrls.filter((m: any) => m.type === 'image').map((m: any) => m.signedUrl || m.url),
              videos: mediaWithUrls.filter((m: any) => m.type === 'video').map((m: any) => ({
                url: m.signedUrl || m.url,
                status: m.status || 'completed',
                transcodedUrl: m.transcoded_url
              }))
            };

            return Response.json(mappedRequest, { headers: corsHeaders });
          }

          if (method === 'PATCH') {
            const body = await request.json() as any;
            const updates: string[] = [];
            const params: any[] = [];
            
            const fieldMap: Record<string, string> = {
              status: 'status',
              technicianId: 'technician_id',
              proposedServiceTime: 'proposed_time',
              isTimeConfirmed: 'is_time_confirmed',
              clientSignOff: 'client_sign_off',
              completionNotes: 'completion_notes',
              technicianNotes: 'technician_notes',
              preferredServiceTime: 'preferred_time'
            };

            for (const [key, val] of Object.entries(body)) {
              if (fieldMap[key]) {
                updates.push(`${fieldMap[key]} = ?`);
                if (typeof val === 'boolean') {
                  params.push(val ? 1 : 0);
                } else {
                  params.push(val);
                }
              }
            }
            
            if (updates.length > 0) {
              updates.push('updated_at = datetime("now")');
              params.push(id);
              await env.DB.prepare(`UPDATE requests SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();
            }
            
            const updated = await env.DB.prepare('SELECT * FROM requests WHERE id = ?').bind(id).first();

            // Send Email on Status Change
            if (body.status && updated.contact_email) {
               const emailService = new EmailService(env.RESEND_API_KEY || '', env.EMAIL_FROM);
               ctx.waitUntil(emailService.send({
                 to: updated.contact_email,
                 subject: `Request Update: ${updated.title}`,
                 html: `<p>Your request status has been updated to: <strong>${body.status}</strong>.</p>`
               }));
            }

            // Create Notification on Status Change
            if (body.status) {
               const notifId = crypto.randomUUID();
               await env.DB.prepare("INSERT INTO notifications (id, user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?, ?)").bind(notifId, updated.user_id, 'Status Update', `Your request "${updated.title}" is now ${body.status}.`, 'info', `/requests/${id}`).run();
            }

            return Response.json(updated, { headers: corsHeaders });
          }
        }
        
        // Technicians
        if (url.pathname === '/api/technicians') {
           const { results } = await env.DB.prepare("SELECT * FROM users WHERE role = 'technician'").all();
           return Response.json(results, { headers: corsHeaders });
        }

        // Admin User Management
        if (url.pathname.startsWith('/api/admin/users')) {
          // Check Admin Role
          if (!userId) return new Response('Unauthorized', { status: 401, headers: corsHeaders });
          const currentUser = await env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(userId).first();
          if (currentUser?.role !== 'admin') {
            return new Response('Forbidden', { status: 403, headers: corsHeaders });
          }

          // List Users
          if (url.pathname === '/api/admin/users' && method === 'GET') {
            const { results } = await env.DB.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
            // Map snake_case to camelCase
            const mappedUsers = results.map((u: any) => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              phoneNumber: u.phone_number,
              location: u.location,
              avatar: u.avatar,
              is2FAEnabled: !!u.is_2fa_enabled,
              createdAt: u.created_at
            }));
            return Response.json(mappedUsers, { headers: corsHeaders });
          }

          // Create User
          if (url.pathname === '/api/admin/users' && method === 'POST') {
            const body = await request.json() as any;
            const id = crypto.randomUUID(); // Generated ID
            
            await env.DB.prepare(`
              INSERT INTO users (id, name, email, role, is_2fa_enabled)
              VALUES (?, ?, ?, ?, ?)
            `).bind(
              id, body.name, body.email, body.role || 'client', 1
            ).run();
            
            const newUser = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
            const mappedUser = {
              id: newUser.id,
              name: newUser.name,
              email: newUser.email,
              role: newUser.role,
              phoneNumber: newUser.phone_number,
              location: newUser.location,
              avatar: newUser.avatar,
              is2FAEnabled: !!newUser.is_2fa_enabled,
              createdAt: newUser.created_at
            };
            return Response.json(mappedUser, { headers: corsHeaders });
          }

          // Single User Operations
          const match = url.pathname.match(/\/api\/admin\/users\/([\w-]+)/);
          if (match) {
            const targetId = match[1];

            // Delete
            if (method === 'DELETE') {
              await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(targetId).run();
              return new Response(null, { status: 204, headers: corsHeaders });
            }

            // Reset Password (Mock)
            if (url.pathname.endsWith('/reset-password') && method === 'POST') {
               return Response.json({ success: true }, { headers: corsHeaders });
            }
          }
        }

      }

      return new Response('Not Found', { status: 404, headers: corsHeaders });
    } catch (e: any) {
      return new Response(e.message, { status: 500, headers: corsHeaders });
    }
  }
};
