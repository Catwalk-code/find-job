import type {
  ContentObject,
  ExamplesObject,
  MediaTypeObject,
  OpenAPIObject,
  PathItemObject,
  ResponseObject,
} from "@nestjs/swagger";

const httpMethods = [
  "get",
  "put",
  "post",
  "delete",
  "options",
  "head",
  "patch",
  "trace",
] as const satisfies readonly (keyof PathItemObject)[];

const responseGroups = [
  {
    code: "2XX",
    description: "Успешный ответ (код 2xx).",
    pattern: /^2\d\d$/,
  },
  {
    code: "4XX",
    description: "Клиентская ошибка (код ответа 4xx).",
    pattern: /^4\d\d$/,
  },
  {
    code: "5XX",
    description: "Ошибка сервера (код ответа 5xx).",
    pattern: /^5\d\d$/,
  },
];

export function groupStatusCodeResponses(document: OpenAPIObject) {
  for (const path of Object.values(document.paths)) {
    if (!path) continue;

    for (const method of httpMethods) {
      const operation = path[method];
      if (!operation) continue;

      for (const group of responseGroups) {
        const responses = Object.entries(operation.responses).filter(
          ([status, response]) =>
            group.pattern.test(status) &&
            response !== undefined &&
            !("$ref" in response),
        );
        if (responses.length === 0) continue;

        const content: ContentObject = {};
        for (const [status, response] of responses) {
          const responseObject = response as ResponseObject;
          for (const [mediaType, media] of Object.entries(
            responseObject.content ?? {},
          )) {
            const current = content[mediaType] ?? {};
            const examples: ExamplesObject = {
              ...current.examples,
            };

            for (const [name, value] of Object.entries(media.examples ?? {})) {
              examples[`${status}_${name}`] = value;
            }
            if (media.example !== undefined) {
              examples[status] = {
                summary: responseObject.description,
                value: media.example,
              };
            }

            const merged: MediaTypeObject = { ...current, ...media };
            delete merged.example;
            merged.examples = examples;
            content[mediaType] = merged;
          }
        }

        const firstResponse = responses[0][1] as ResponseObject;
        const groupedResponse: ResponseObject = {
          ...firstResponse,
          description: group.description,
          content,
        };

        for (const [status] of responses) {
          delete operation.responses[status];
        }
        operation.responses[group.code] = groupedResponse;
      }
    }
  }

  return document;
}
