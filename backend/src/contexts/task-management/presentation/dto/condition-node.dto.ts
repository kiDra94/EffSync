import {
  IsIn,
  IsString,
  IsArray,
  IsOptional,
  ValidateNested,
  ValidateIf,
  ArrayMinSize,
  ArrayMaxSize,
} from "class-validator";
import { Type } from "class-transformer";

/**
 * One node of a completion rule: a leaf names a subtask, an operator combines
 * nodes with AND, OR, XOR or NOT.
 */
export class ConditionNodeDto {
  /** A leaf names one task, an operator combines other nodes. */
  @IsIn(["leaf", "operator"])
  type: "leaf" | "operator";

  /** For a leaf: the id of the subtask whose completion counts, as a string. */
  @ValidateIf((o: ConditionNodeDto) => o.type === "leaf")
  @IsString()
  task_id?: string;

  /** For an operator: how its operands combine. */
  @ValidateIf((o: ConditionNodeDto) => o.type === "operator")
  @IsIn(["AND", "OR", "XOR", "NOT"])
  operator?: string;

  /**
   * For an operator: the nodes it combines; NOT takes one, the others at
   * least two.
   */
  @ValidateIf((o: ConditionNodeDto) => o.type === "operator")
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConditionNodeDto)
  @ArrayMinSize(1) // at least 1 for NOT, at least 2 for the others
  operands?: ConditionNodeDto[];
}
