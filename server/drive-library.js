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
  // Avoid inheriting permissions from a previously shared folder. A new
  // private folder is created when only shared matches exist.
  const result = await drive.files.list({ q, fields: 'files(id,shared,ownedByMe)', pageSize: 100 });
  const privateFolder = result.data.files?.find(file => file.ownedByMe === true && file.shared === false);
  if (privateFolder) return privateFolder.id;
  return (
    await drive.files.create({
      requestBody: { name, mimeType: FOLDER_MIME, ...(parent ? { parents: [parent] } : {}) },
      fields: 'id',
    })
  ).data.id;
}
