// Sends domains I own but don't use to keenant.com/domains, which says they're
// for sale and names the domain. 302, not 301, so browsers don't cache it
// forever in case a domain is sold or reused.
export default {
  fetch(request) {
    const host = new URL(request.url).hostname.replace(/^www\./, "");
    return Response.redirect(`https://keenant.com/domains/?d=${encodeURIComponent(host)}`, 302);
  },
};
