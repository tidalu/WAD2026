import './setup';                       // must be the first import
import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { db } from '../src/db/connections';
import { seed } from '../src/db/seed';  
import { app } from '../src/app';

seed(db);