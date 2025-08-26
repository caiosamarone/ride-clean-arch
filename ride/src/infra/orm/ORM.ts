import { Transaction } from '../../domain/entity/transaction';
import DatabaseConnection from '../database/pg-promise';

export default class ORM {
  constructor(readonly connection: DatabaseConnection) {
    this.connection = connection;
  }

  async save(model: Model) {
    const columns = model.columns.map((col) => col.column).join(', ');
    const params = model.columns
      .map((col, index) => `$${index + 1}`)
      .join(', ');
    const values = model.columns.map((col) => model[col.property]);
    const query = `insert into ${model.schema}.${model.table} (${columns}) values (${params}) `;
    await this.connection.query(query, values);
  }

  async get(model: any, field: string, value: any) {
    const query = `select * from ${model.prototype.schema}.${model.prototype.table} where ${field} = $1`;
    const [data] = await this.connection.query(query, [value]);
    if (!data) throw new Error('Row data not found');
    const obj = new model();
    for (const column of model.prototype.columns) {
      if (column.type === 'number') {
        obj[column.property] = Number(data[column.column]);
      } else {
        obj[column.property] = data[column.column];
      }
    }

    return obj;
  }
}

export class Model {
  schema!: string;
  table!: string;
  columns!: { column: string; property: string; type: string; pk: boolean }[];
  [property: string]: any;
}

export function model(schema: string, table: string) {
  return function (target: any) {
    target.prototype.schema = schema;
    target.prototype.table = table;
  };
}

export function column(column: string, type: string = 'string') {
  return function (target: any, propertyKey: string) {
    target.columns = target.columns || [];
    target.columns.push({ column, property: propertyKey, type });
  };
}
