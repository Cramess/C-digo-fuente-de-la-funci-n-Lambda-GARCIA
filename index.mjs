import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
  GetCommand,
  DeleteCommand
} from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const dynamo = DynamoDBDocumentClient.from(client);

const TABLE_NAME = "EstudiantesEvento";

export const handler = async (event) => {
  try {
    const method = event.requestContext?.http?.method || event.httpMethod;
    const id = event.pathParameters?.id;
    if (method === "POST") {

      const estudiante = JSON.parse(event.body);

      await dynamo.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: estudiante
      }));

      return {
        statusCode: 201,
        body: JSON.stringify({
          mensaje: "Estudiante registrado correctamente",
          id: estudiante.id
        })
      };
    }
    if (method === "GET" && !id) {
      const datos = await dynamo.send(new ScanCommand({
        TableName: TABLE_NAME
      }));
      return {
        statusCode: 200,
        body: JSON.stringify(datos.Items)
      };
    }
    if (method === "GET" && id) {

      const datos = await dynamo.send(new GetCommand({
        TableName: TABLE_NAME,
        Key: { id }
      }));

      if (!datos.Item) {
        return {
          statusCode: 404,
          body: JSON.stringify({
            mensaje: "No se encontró el estudiante solicitado"
          })
        };
      }

      return {
        statusCode: 200,
        body: JSON.stringify(datos.Item)
      };
    }
    if (method === "DELETE") {

      await dynamo.send(new DeleteCommand({
        TableName: TABLE_NAME,
        Key: { id }
      }));

      return {
        statusCode: 200,
        body: JSON.stringify({
          mensaje: "Estudiante eliminado correctamente"
        })
      };
    }

    return {
      statusCode: 400,
      body: JSON.stringify({
        mensaje: "Método no soportado"
      })
    };

  } catch (error) {

    console.error(error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message
      })
    };

  }
};