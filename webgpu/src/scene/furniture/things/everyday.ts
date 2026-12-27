import { kinds as cloth } from './cloth';
import { kinds as cottage } from './cottage';
import { kinds as doors } from './doors';
import { kinds as goods } from './goods';
import { kinds as harbour } from './harbour';
import { kinds as match } from './match';
import { kinds as rail } from './rail';
import { kinds as sea } from './sea';
import { kinds as small } from './small';
import { kinds as tickets } from './tickets';
import { kinds as wall } from './wall';
import { kinds as yard } from './yard';

/** What most homes have something of. Fetched as one file, which is a tenth smaller than its parts would be. */
export const kinds = { ...cloth, ...cottage, ...doors, ...goods, ...harbour, ...match, ...rail, ...sea, ...small, ...tickets, ...wall, ...yard };
