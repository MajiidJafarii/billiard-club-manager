import {
  defineConfig,
} from "orval"


export default defineConfig({
  billiardApi: {
    input: {
      target:
        "http://web:8000/api/schema/?format=json",
    },

    output: {
      target:
        "./src/shared/api/generated/api.ts",

      schemas:
        "./src/shared/api/generated/model",

      client:
        "react-query",

      httpClient:
        "axios",

      clean:
        true,

      override: {
        mutator: {
          path:
            "./src/shared/api/custom-instance.ts",

          name:
            "customInstance",
        },
      },
    },
  },
})
