const FOLDER_MIME = 'application/vnd.google-apps.folder';
const escapeQuery = (value) => String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
export async function findOrCreateFolder(drive, name, parent) {
  const q =
    "name = '" +
    escapeQuery(name) +
    "' and mimeType = '" +
    FOLDER_MIME +
    "' and trashed = false and 'me' in owners" +
    " and '" + escapeQuery(parent || 'root') + "' in parents";
  const result = await drive.files.list({ q, fields: 'files(id)', pageSize: 100 });
  if (result.data.files?.length) return result.data.files[0].id;
  return (
    await drive.files.create({
      requestBody: { name, mimeType: FOLDER_MIME, ...(parent ? { parents: [parent] } : {}) },
      fields: 'id',
    })
  ).data.id;
}
