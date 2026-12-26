// CloudFront viewer-request function "palacefacet-branded-preview-router" (cloudfront-js-2.0).
// https://<slug>.preview.palacefacet.com/<path>  ->  s3://<bucket>/<slug>/<path>
var HOST = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.preview\.palacefacet\.com$/;

function handler(event) {
  var request = event.request;
  var host = request.headers.host ? request.headers.host.value.toLowerCase() : '';
  var match = HOST.exec(host);
  if (!match) {
    return {
      statusCode: 404,
      statusDescription: 'Not Found',
      headers: {
        'content-type': { value: 'text/plain; charset=utf-8' },
        'x-robots-tag': { value: 'noindex, nofollow' }
      },
      body: 'There is no preview at this address.'
    };
  }
  var uri = request.uri;
  if (uri.endsWith('/')) uri += 'index.html';
  request.uri = '/' + match[1] + uri;
  return request;
}
