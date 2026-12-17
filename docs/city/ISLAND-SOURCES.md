# Search local services from Island HQ

Island HQ can look up Paperclip board issues and OpenViking context for a saved Office company. Both connections start disabled. Opening HQ or submitting blank text sends no requests to either service. A search sends the same trimmed phrase to each service mapped to the selected company. Use a phrase you are comfortable sharing with both.

## Configure the Office server

1. Run the services you want to use on the same host as the Office server. Office connects over HTTP to `127.0.0.1` in its own network namespace. A container has its own loopback interface.
2. Save your Office company and get its UUID from the company record. Find the corresponding Paperclip company UUID and choose a dedicated, indexed OpenViking folder. Use a separate folder and board for each business.
3. Create a private JSON file outside the project, web root and agent workspaces. On Linux or macOS you can use the following commands.

```sh
mkdir -p "$HOME/.config/qubit-office"
export QUBIT_OFFICE_ISLAND_SOURCES="$HOME/.config/qubit-office/island-sources.json"
(umask 077 && touch "$QUBIT_OFFICE_ISLAND_SOURCES")
chmod 600 "$QUBIT_OFFICE_ISLAND_SOURCES"
```

4. Edit the file. Replace the sample outer key with the Office UUID and change the service settings to match your installation. Omit a service to disable it. Add a separate top-level entry for each company.

```json
{
  "ae297000-833c-4c63-83db-2a236c108fe1": {
    "paperclip": {
      "port": 3100,
      "companyId": "c0d3641d-cf72-47d7-af7a-57d61d3cd75a"
    },
    "openviking": {
      "port": 1933,
      "targetUri": "viking://resources/studio"
    }
  }
}
```

5. If a service requires authentication, add its own `apiKey` string beside `port`. Choose a credential with the least access needed for the selected board or folder. Paperclip receives a bearer token. OpenViking receives an `X-API-Key` header. Keep the keys in this file and out of company records, browser settings, screenshots and source control.
6. Start the Office server in the shell with the exported variable, or set the absolute path in the Office service's environment. Keep the file under 64 KiB. On POSIX systems the server user must own it, with no group or other permissions. On Windows, restrict access to the server user with file permissions. Office reads the file again for each lookup. To disable all lookups, remove the variable and restart Office.

Use a concrete folder below `viking://resources/` or a canonical memory folder such as `viking://user/maya/memories/work`. Folder names start with an ASCII letter, digit, underscore or hyphen and may also contain dots after the first character. Root searches, home aliases and parent traversal are rejected. No host, URL, custom headers or network destination can be chosen in the browser.

## Check a search

Try a distinctive term from an existing issue title or indexed note. Search phrases can contain up to 200 characters. Each configured service gets one request with a three-second deadline and a 256 KiB response limit. Office does not follow redirects. It checks the returned company UUID or URI boundary and displays up to eight matches per service. Only issue identifiers, titles and status, or context URIs and short abstracts, reach the panel. Keep sensitive data out of these fields. Automated masking cannot recognize every secret.

| State | Meaning |
| --- | --- |
| `off` | No mapping for this service and company. |
| `ready` | Settings passed validation. Connectivity has not been tested. |
| `ok` | The search succeeded. No matches can be a valid result. |
| `unavailable` | Check file permissions, UUIDs, folder, port, key and service health. Invalid terms, timeouts, redirects and oversized responses also produce this state. |

Office makes read requests only. Paperclip may log search terms in request URLs. OpenViking can use an external embedding provider depending on its own settings. Review those settings before searching private text. Office sends no session transcript, agent instruction, approval or write request.

## API references and local checks

- [Paperclip issue listing](https://github.com/paperclipai/paperclip/blob/b77e7298abaa0cd79a393888cab69d9aa64965da/docs/api/issues.md) and [list handler](https://github.com/paperclipai/paperclip/blob/b77e7298abaa0cd79a393888cab69d9aa64965da/server/src/routes/issues.ts#L9633-L10071) define the company route. Office uses `GET /api/companies/{companyId}/issues` with `q`, `scope=board`, `view=index` and `limit=8`.
- [OpenViking retrieval](https://github.com/volcengine/OpenViking/blob/81c17f25e689909692be3f5ee38890011acf2b72/docs/en/api/06-retrieval.md) describes `POST /api/v1/search/find`. Office sends `query`, `target_uri` and `limit` without session context or full document reads.
- Run `npm test -- server/island-sources.test.ts` to check requests and failure handling against temporary loopback HTTP servers. These tests use no live credentials or provider installations.
