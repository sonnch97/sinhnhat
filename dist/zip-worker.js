importScripts('zip-core.js');
self.onmessage = async ({ data }) => {
  try { const blob = await BirthdayZip.create(data.entries, progress => self.postMessage({ type: 'progress', ...progress })); self.postMessage({ type: 'complete', blob }); }
  catch (error) { self.postMessage({ type: 'error', message: error.message }); }
};
