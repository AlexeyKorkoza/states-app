import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from "typeorm";

import { CountyEntity } from "./county.entity.ts";

/**
 * State row stored in the public schema.
 */
@Entity({ name: "states", schema: "public" })
export class StateEntity {
  @PrimaryGeneratedColumn("identity", {
    generatedIdentity: "ALWAYS",
    type: "integer",
  })
  public id!: number;

  @Column({ type: "text", unique: true })
  public name!: string;

  @Column({ type: "integer" })
  public population!: number;

  @OneToMany(() => CountyEntity, (county: CountyEntity) => county.state)
  public counties!: Relation<CountyEntity[]>;
}
