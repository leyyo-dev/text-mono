// The literals of the package get their FQNs here: their texts are under these FQNs, and they are
// `literal` stereotypes. CaseType lives in @leyyo/rule-types, which has no core to register it.
import { defineLiteral } from '@leyyo/core';
import { CaseTypeItems } from '@leyyo/rule-types';
import { FQN } from './leyyo/namespace.ts';

defineLiteral(CaseTypeItems, FQN.of('CaseType'));
