/**
 * Organon Workspace — minimal Google Apps Script hosting adapter.
 * Reference implementation. Merge with an existing deployment only after
 * inspecting its doGet function and sharing/execution settings.
 * Configure one approved project-state source per deployment in Script properties:
 * ORGANON_STATE_FILE_ID = ID of the intended Drive file or Google Doc
 * ORGANON_STATE_FORMAT = json (default) or doc
 * Deploy only with the intended organisation-approved audience and execution
 * identity. Never expose private Drive data via a public web app.
 */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Organon Workspace')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function readOrganonState() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ORGANON_STATE_FILE_ID');
  var format = props.getProperty('ORGANON_STATE_FORMAT') || 'json';
  if (!id) throw new Error('Configure the intended project state file ID in Script properties.');
  var text;
  if (format === 'doc') {
    text = DocumentApp.openById(id).getBody().getText();
  } else if (format === 'json') {
    text = DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8');
  } else {
    throw new Error('State format must be json or doc.');
  }
  var state;
  try { state = JSON.parse(text.replace(/^\uFEFF/, '')); }
  catch (e) { throw new Error('The configured project state is not valid JSON. Correct it in Drive, then refresh.'); }
  if (!state || state.schemaVersion !== 1 || !state.current || !state.project || !Array.isArray(state.plan)) {
    throw new Error('The configured file is not an Organon Workspace state.');
  }
  return state;
}

/** Optional: fetch only the public shared catalogue; never forward project data. */
function readOrganonCatalogue() {
  var response = UrlFetchApp.fetch('https://cinaedvsstudios.github.io/OrganonGallery/ai-resources/catalogue.json', {muteHttpExceptions:true});
  if (response.getResponseCode() !== 200) throw new Error('Public catalogue returned HTTP ' + response.getResponseCode());
  var catalogue = JSON.parse(response.getContentText());
  if (!catalogue || !Array.isArray(catalogue.modules)) throw new Error('Public catalogue is unavailable or invalid.');
  return catalogue;
}
