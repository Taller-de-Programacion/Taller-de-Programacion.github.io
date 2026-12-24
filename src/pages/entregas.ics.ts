import type { APIContext } from 'astro';
import { generarIcs } from '../lib/ics';

export const GET = ({ site }: APIContext) => generarIcs(site!, true);
