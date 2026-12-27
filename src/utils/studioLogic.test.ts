import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../data/studioData';
import {
  computeCardTilt,
  computeCrystalTransform,
  computeScrollRatio,
  filterProjects,
  interpolateCounter,
  validateContactForm,
} from './studioLogic';

test('computeScrollRatio clamps between 0 and 1', () => {
  assert.equal(computeScrollRatio(0, 900), 0);
  assert.equal(computeScrollRatio(-120, 900), 0);
  assert.equal(computeScrollRatio(450, 900), 0.5);
  assert.equal(computeScrollRatio(1800, 900), 1);
  assert.equal(computeScrollRatio(300, 0), 0);
});

test('computeCrystalTransform shrinks and glides to bottom-right on scroll', () => {
  const hero = computeCrystalTransform(0, 1440);
  const mid = computeCrystalTransform(0.5, 1440);
  const corner = computeCrystalTransform(1, 1440);

  assert.equal(hero.scrollStage, 'hero');
  assert.equal(mid.scrollStage, 'transition');
  assert.equal(corner.scrollStage, 'corner');

  assert.ok(corner.scale < hero.scale, 'crystal should shrink on scroll');
  assert.ok(corner.x > hero.x, 'crystal should glide right on scroll');
  assert.ok(corner.y < hero.y, 'crystal should glide downward on scroll');

  const mobileHero = computeCrystalTransform(0, 390);
  assert.ok(mobileHero.scale < hero.scale, 'crystal should scale down for mobile viewports');
});

test('computeCardTilt centers at zero and bounds rotation angles', () => {
  const rect = { left: 100, top: 200, width: 300, height: 200 };
  const center = computeCardTilt(250, 300, rect, 10);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.glowX, 50);
  assert.equal(center.glowY, 50);

  const topRight = computeCardTilt(400, 200, rect, 10);
  assert.equal(topRight.rotateY, 10);
  assert.equal(topRight.rotateX, 10);

  const outOfBounds = computeCardTilt(9999, -9999, rect, 12);
  assert.equal(outOfBounds.rotateY, 12);
  assert.equal(outOfBounds.rotateX, 12);
});

test('interpolateCounter eases monotonically from 0 to target', () => {
  assert.equal(interpolateCounter(50, 0), 0);
  assert.equal(interpolateCounter(50, 1), 50);
  const half = interpolateCounter(50, 0.5);
  assert.ok(half > 25 && half < 50, 'ease-out cubic should pass midpoint before t=0.5');
  assert.equal(interpolateCounter(99.9, 1, 1), 99.9);
});

test('filterProjects returns all items or exact category subset', () => {
  assert.equal(filterProjects(PROJECTS, 'All').length, PROJECTS.length);
  const erpProjects = filterProjects(PROJECTS, 'ERP & Software');
  assert.ok(erpProjects.length > 0);
  assert.ok(erpProjects.every((p) => p.category === 'ERP & Software'));
});

test('validateContactForm catches invalid inputs and accepts valid Indian inquiries', () => {
  const empty = validateContactForm({
    name: '',
    email: '',
    phone: '',
    service: 'erp',
    message: '',
  });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.message);

  const badEmailAndPhone = validateContactForm({
    name: 'Rohan Kulkarni',
    email: 'not-an-email',
    phone: 'abc',
    service: 'web-ui',
    message: 'Need a corporate website and UI refresh for our studio.',
  });
  assert.equal(badEmailAndPhone.valid, false);
  assert.ok(badEmailAndPhone.errors.email);
  assert.ok(badEmailAndPhone.errors.phone);

  const valid = validateContactForm({
    name: 'Ananya Deshmukh',
    email: 'ananya@deshmukhindustries.in',
    phone: '+91 98204 71240',
    service: 'erp',
    message: 'We need a custom inventory and GST billing ERP for three branches.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
