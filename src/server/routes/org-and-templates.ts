import { ShareError } from '../../ports/openmaus-share/folder-disk.js';
import type { RouteModule } from '../http.js';

export const handleOrgAndTemplatesRoutes: RouteModule = async ({ req, url, services, body, send }) => {
  const { config, runtime, organizations, templates, remoteTemplateCatalog, templateRequests, templateVersions, browsers } = services;

  // Organizations
  if (url.pathname === '/v1/organizations/browser-link' && req.method === 'POST') {
    return send(200, await browsers.organizationBrowser.link((await body(req)).workspace));
  }
  const organizationOperation = /^\/v1\/organizations(?:\/([a-f0-9-]{36}))?\/operations\/([A-Za-z0-9_-]{1,100})$/.exec(url.pathname);
  if (organizationOperation && req.method === 'GET') {
    return send(200, await organizations.operation(organizationOperation[1] ?? null, organizationOperation[2]!));
  }
  const organizationAccess = /^\/v1\/organizations\/([a-f0-9-]{36})\/access\/([A-Za-z0-9][A-Za-z0-9_-]{0,79})$/.exec(url.pathname);
  if (organizationAccess && req.method === 'GET') {
    return send(200, await organizations.accessFor(organizationAccess[1]!, organizationAccess[2]!));
  }
  if (url.pathname === '/v1/organizations') {
    if (req.method === 'GET') return send(200, await organizations.list());
    if (req.method === 'POST') return send(201, await organizations.create(await body(req)));
  }
  const organization = /^\/v1\/organizations\/([a-f0-9-]{36})(?:\/(changes))?$/.exec(url.pathname);
  if (organization) {
    if (req.method === 'GET' && !organization[2]) return send(200, await organizations.view(organization[1]!));
    if (req.method === 'POST' && organization[2] === 'changes') return send(200, await organizations.change(organization[1]!, await body(req)));
    return send(405, { error: 'Method not allowed' });
  }

  // Template catalog, remote imports, install requests & version upgrades
  if (url.pathname === '/v1/templates' && req.method === 'GET') return send(200, await templates.list());
  if (url.pathname === '/v1/template-sources' && req.method === 'GET') return send(200, remoteTemplateCatalog.sources());
  const remoteCatalog = /^\/v1\/template-sources\/([a-f0-9]{64})\/catalog$/.exec(url.pathname);
  if (remoteCatalog && req.method === 'GET') return send(200, await remoteTemplateCatalog.catalog(remoteCatalog[1]!));
  if (url.pathname === '/v1/template-imports/preview' && req.method === 'POST') {
    const { workspace, ...input } = await body(req);
    if (typeof workspace !== 'string') throw new ShareError('Choose the original import project.');
    return send(200, await remoteTemplateCatalog.preview(input));
  }
  if (url.pathname === '/v1/template-imports' && req.method === 'POST') {
    const { workspace, ...input } = await body(req);
    if (typeof workspace !== 'string') throw new ShareError('Choose the original import project.');
    return send(200, await remoteTemplateCatalog.import(input, workspace));
  }
  const remoteImport = /^\/v1\/template-imports\/([A-Za-z0-9_-]{1,100})$/.exec(url.pathname);
  if (remoteImport && req.method === 'GET') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) throw new ShareError('Choose the original import project.');
    return send(200, await remoteTemplateCatalog.receipt(workspace, remoteImport[1]!));
  }
  if (url.pathname === '/v1/template-presets' && req.method === 'GET') return send(200, await templates.presets());
  if (url.pathname === '/v1/template-installs' && req.method === 'GET') {
    return send(200, await templates.installation(url.searchParams.get('workspace'), url.searchParams.get('requestId')));
  }
  if (url.pathname === '/v1/template-installations' && req.method === 'GET') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) throw new ShareError('Choose the original project.');
    return send(200, await templates.installed(workspace));
  }
  if (url.pathname === '/v1/template-install-requests' && req.method === 'GET') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) throw new ShareError('Choose the original project.');
    return send(200, await templateRequests.list(workspace));
  }
  if (url.pathname === '/v1/template-install-requests/link' && req.method === 'POST') {
    if (req.headers.host !== `127.0.0.1:${config.port}`) return send(403, { error: 'Use the local installation address.' });
    return send(200, await browsers.templateBrowser.link((await body(req)).workspace));
  }
  const templateVersion = /^\/v1\/template-versions\/([A-Za-z0-9_-]{1,100})(?:\/(preview|apply|cancel|additions)|\/operations\/([a-f0-9]{64}))?$/.exec(url.pathname);
  if (templateVersion) {
    const [, installation, action, operation] = templateVersion;
    if (req.method === 'GET' && !action) {
      const workspace = url.searchParams.get('workspace');
      if (!workspace) throw new ShareError('Choose the original installation project.');
      return send(200, operation ? await templateVersions.operation(workspace, installation!, operation) : await templateVersions.history(workspace, installation!));
    }
    if (req.method === 'POST' && action) {
      const { workspace, ...value } = await body(req, 1_100_000);
      if (typeof workspace !== 'string') throw new ShareError('Choose the original installation project.');
      return send(200, action === 'additions'
        ? await templateVersions.additionOptions(workspace, installation!, value)
        : action === 'preview' ? await templateVersions.preview(workspace, installation!, value)
          : action === 'apply' ? await templateVersions.apply(workspace, installation!, value)
            : await templateVersions.cancel(workspace, installation!, value));
    }
    return send(405, { error: 'Method not allowed' });
  }
  const templateRequest = /^\/v1\/template-install-requests\/([a-f0-9]{64})(?:\/(decision))?$/.exec(url.pathname);
  if (templateRequest) {
    if (req.method === 'GET' && !templateRequest[2]) {
      const workspace = url.searchParams.get('workspace');
      if (!workspace) throw new ShareError('Choose the original project.');
      return send(200, await templateRequests.read(workspace, templateRequest[1]!));
    }
    if (req.method === 'POST' && templateRequest[2] === 'decision') {
      const { workspace, ...decision } = await body(req, 1_100_000);
      if (typeof workspace !== 'string') throw new ShareError('Choose the original installation project.');
      return send(200, await templateRequests.decide(workspace, templateRequest[1]!, decision));
    }
    return send(405, { error: 'Method not allowed' });
  }
  if (url.pathname === '/v1/templates/preview' && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => key !== 'folder')) throw new Error('Provide only the chosen source template folder.');
    return send(200, templates.preview(input.folder));
  }
  const template = /^\/v1\/templates\/([a-z0-9][a-z0-9-]{0,47})(?:\/(export|install))?$/.exec(url.pathname);
  if (template) {
    const slug = template[1]!;
    if (req.method === 'GET' && !template[2]) return send(200, await templates.read(slug));
    if (req.method === 'PUT' && !template[2]) return send(200, await templates.add(slug, await body(req)));
    if (req.method === 'DELETE' && !template[2]) return send(200, await templates.remove(slug, await body(req)));
    if (req.method === 'POST' && template[2] === 'export') return send(200, await templates.export(slug, await body(req)));
    if (req.method === 'POST' && template[2] === 'install') return send(200, await templates.install(slug, await body(req), runtime));
  }

  return false;
};
