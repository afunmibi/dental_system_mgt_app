import api from '../api';

/**
 * Fetch an authenticated export endpoint as a blob and trigger a browser
 * download, honouring the server's Content-Disposition filename when present.
 */
export async function downloadFile(url, fallbackName = 'download') {
    const res = await api.get(url, { responseType: 'blob' });
    const disposition = res.headers?.['content-disposition'] || '';
    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
    const filename = match ? decodeURIComponent(match[1].replace(/['"]/g, '')) : fallbackName;

    const blobUrl = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
}
