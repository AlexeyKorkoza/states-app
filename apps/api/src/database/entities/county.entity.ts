import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from "typeorm";

import { StateEntity } from "./state.entity.js";

/**
 * County row owned by one state in the public schema.
 */
@Entity({ name: "counties", schema: "public" })
@Unique("UQ_counties_state_id_name", ["stateId", "name"])
export class CountyEntity {
  @PrimaryGeneratedColumn("identity", {
    generatedIdentity: "ALWAYS",
    type: "integer",
  })
  public id!: number;

  @Column({ name: "state_id", type: "integer" })
  public stateId!: number;

  @Column({ type: "text" })
  public name!: string;

  @Column({ type: "integer" })
  public population!: number;

  @ManyToOne(() => StateEntity, (state: StateEntity) => state.counties, {
    nullable: false,
    onDelete: "CASCADE",
    onUpdate: "RESTRICT",
  })
  @JoinColumn({
    foreignKeyConstraintName: "FK_counties_state_id",
    name: "state_id",
    referencedColumnName: "id",
  })
  public state!: Relation<StateEntity>;
}
