import type { MigrationInterface, QueryRunner } from "typeorm";

const CREATE_STATES_TABLE_SQL = `
  CREATE TABLE "public"."states" (
    "id" integer GENERATED ALWAYS AS IDENTITY NOT NULL,
    "name" text NOT NULL,
    "population" integer NOT NULL,
    CONSTRAINT "PK_states" PRIMARY KEY ("id"),
    CONSTRAINT "UQ_states_name" UNIQUE ("name"),
    CONSTRAINT "CHK_states_name_trimmed_not_empty" CHECK (btrim("name") <> ''),
    CONSTRAINT "CHK_states_population_non_negative" CHECK ("population" >= 0)
  )
`;

const CREATE_COUNTIES_TABLE_SQL = `
  CREATE TABLE "public"."counties" (
    "id" integer GENERATED ALWAYS AS IDENTITY NOT NULL,
    "state_id" integer NOT NULL,
    "name" text NOT NULL,
    "population" integer NOT NULL,
    CONSTRAINT "PK_counties" PRIMARY KEY ("id"),
    CONSTRAINT "UQ_counties_state_id_name" UNIQUE ("state_id", "name"),
    CONSTRAINT "FK_counties_state_id"
      FOREIGN KEY ("state_id") REFERENCES "public"."states" ("id")
      ON DELETE CASCADE
      ON UPDATE RESTRICT,
    CONSTRAINT "CHK_counties_name_trimmed_not_empty" CHECK (btrim("name") <> ''),
    CONSTRAINT "CHK_counties_population_non_negative" CHECK ("population" >= 0)
  )
`;

const DROP_COUNTIES_TABLE_SQL = `DROP TABLE "public"."counties"`;

const DROP_STATES_TABLE_SQL = `DROP TABLE "public"."states"`;

/**
 * Creates the public states and counties tables.
 */
export class CreateStateTables1765656000000 implements MigrationInterface {
  public readonly name = "CreateStateTables1765656000000";

  /**
   * Creates states and counties with identity keys and check constraints.
   * @param queryRunner - Runner for the migration transaction.
   */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(CREATE_STATES_TABLE_SQL);
    await queryRunner.query(CREATE_COUNTIES_TABLE_SQL);
  }

  /**
   * Drops counties and then states.
   * @param queryRunner - Runner for the migration transaction.
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(DROP_COUNTIES_TABLE_SQL);
    await queryRunner.query(DROP_STATES_TABLE_SQL);
  }
}
