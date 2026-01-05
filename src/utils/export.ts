export function exportRequestsToCSV(requests: any[]) {
  if (!requests || requests.length === 0) {
    alert("No data to export");
    return;
  }

  const headers = ['ID', 'Title', 'Status', 'Priority', 'Requestor', 'Location', 'Created At'];
  const keys = ['id', 'title', 'status', 'priority', 'requestorName', 'location', 'createdAt'];

  const csvContent = [
    headers.join(','),
    ...requests.map(req => keys.map(key => {
      const value = req[key];
      if (value === null || value === undefined) return '';
      if (typeof value === 'string') {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `requests_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
