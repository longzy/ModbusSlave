export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Modbus Simulator API",
    version: "1.0.0",
    description: "REST API for Modbus Simulator. Provides endpoints for reading/writing registers, managing simulation rules, and controlling snapshots.",
  },
  servers: [
    {
      url: "/",
      description: "Local server",
    },
  ],
  paths: {
    "/api/slaves": {
      get: {
        summary: "Get all slaves",
        description: "Returns a list of all configured Modbus slaves and their current state.",
        responses: {
          "200": {
            description: "A list of slaves",
          },
        },
      },
    },
    "/api/slaves/{unitId}": {
      get: {
        summary: "Get specific slave",
        description: "Returns the state of a specific slave by unit ID.",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
            description: "The Modbus unit ID of the slave",
          },
        ],
        responses: {
          "200": { description: "Slave data" },
          "404": { description: "Slave not found" },
        },
      },
    },
    "/api/slaves/{unitId}/registers": {
      post: {
        summary: "Write to holding registers",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  address: { type: "integer", example: 0 },
                  value: { type: "integer", example: 100 },
                },
                required: ["address", "value"],
              },
            },
          },
        },
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/input-registers": {
      post: {
        summary: "Write to input registers",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  address: { type: "integer", example: 0 },
                  value: { type: "integer", example: 100 },
                },
                required: ["address", "value"],
              },
            },
          },
        },
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/coils": {
      post: {
        summary: "Write to coils",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  address: { type: "integer", example: 0 },
                  value: { type: "boolean", example: true },
                },
                required: ["address", "value"],
              },
            },
          },
        },
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/discrete-inputs": {
      post: {
        summary: "Write to discrete inputs",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  address: { type: "integer", example: 0 },
                  value: { type: "boolean", example: true },
                },
                required: ["address", "value"],
              },
            },
          },
        },
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/simulation/start": {
      post: {
        summary: "Start simulation engine",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/simulation/stop": {
      post: {
        summary: "Stop simulation engine",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/rules": {
      post: {
        summary: "Update simulation rules",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    type: { type: "string", enum: ["increment", "random", "sine", "script", "exception"] },
                    address: { type: "integer" },
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/logs": {
      get: {
        summary: "Get simulation logs",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/snapshots": {
      post: {
        summary: "Create a snapshot",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "My Snapshot" },
                },
                required: ["name"],
              },
            },
          },
        },
        responses: {
          "200": { description: "Success" },
          "404": { description: "Slave not found" },
        },
      },
    },
    "/api/slaves/{unitId}/snapshots/{snapshotId}/apply": {
      post: {
        summary: "Apply a snapshot",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
          {
            name: "snapshotId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/slaves/{unitId}/snapshots/{snapshotId}": {
      delete: {
        summary: "Delete a snapshot",
        parameters: [
          {
            name: "unitId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
          {
            name: "snapshotId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Success" },
        },
      },
    },
    "/api/config": {
      get: {
        summary: "Get global configuration",
        responses: {
          "200": { description: "Success" },
        },
      },
      post: {
        summary: "Update global configuration",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  tcpPort: { type: "integer" },
                  protocol: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Success" },
        },
      },
    },
  },
};
