/**
 * One county row as returned by the database driver.
 */
export type CountyRow = Readonly<{
  id: number;
  name: string;
  population: number | string;
}>;
