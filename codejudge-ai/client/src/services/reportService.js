import api from './api';

const reportService = {
  /**
   * Downloads the PDF report for one analysis and triggers a
   * browser "Save As" via a temporary object URL. Errors from this
   * endpoint come back as a Blob (since we requested responseType:
   * 'blob' for the whole request) even when the server sent JSON, so
   * we have to read it back out as text before it's usable as an
   * error message.
   */
  async downloadReport(analysisId, filenameHint = 'codejudge-report') {
    let response;
    try {
      response = await api.get(`/reports/${analysisId}/download`, { responseType: 'blob' });
    } catch (error) {
      throw await normalizeBlobError(error);
    }

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${filenameHint}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);
  },
};

async function normalizeBlobError(error) {
  const data = error.response?.data;

  if (data instanceof Blob && data.type.includes('json')) {
    try {
      const text = await data.text();
      const parsed = JSON.parse(text);
      // Reshape into the same error.response.data.message shape the
      // rest of the app already expects to read.
      error.response.data = parsed;
    } catch {
      // Blob wasn't valid JSON after all — leave the original error alone.
    }
  }

  return error;
}

export default reportService;
