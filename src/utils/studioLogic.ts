import type { ProjectItem, ServiceId, WorkCategory } from '../data/studioData';

export interface CrystalTransform {
  scale: number;
  x: number;
  y: number;
  scrollStage: 'hero' | 'transition' | 'corner';
}

export interface CardTilt {
  rotateX: number;
  rotateY: number;
  glowX: number;
  glowY: number;
}

export interface RectBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ContactFormValues {
  name: string;
  email: string;
  phone: string;
  service: ServiceId | 'general';
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function computeScrollRatio(scrollY: number, viewportHeight: number): number {
  if (viewportHeight <= 0) {
    return 0;
  }
  return clamp(scrollY / viewportHeight, 0, 1);
}

/**
 * Computes the target 3D crystal cluster placement and scale based on scroll ratio
 * and viewport width. In the hero, the crystal anchors on the right flank (or upper-right
 * gently offset on compact screens). On scroll, it shrinks and glides smoothly to the
 * bottom-right corner so service cards and subsequent sections remain unobstructed.
 */
export function computeCrystalTransform(
  scrollRatio: number,
  viewportWidth: number
): CrystalTransform {
  const sc = clamp(scrollRatio, 0, 1);
  const isCompact = viewportWidth < 768;
  const isTablet = viewportWidth >= 768 && viewportWidth < 1100;

  const baseScale = isCompact ? 0.56 : isTablet ? 0.8 : 0.96;
  const minScale = isCompact ? 0.19 : 0.25;
  const scale = baseScale - sc * (baseScale - minScale);

  const startX = isCompact ? 0.55 : isTablet ? 2.15 : 2.95;
  const endX = isCompact ? 1.5 : isTablet ? 4.35 : 6.15;
  const x = startX + sc * (endX - startX);

  const startY = isCompact ? 1.25 : 0.08;
  const endY = isCompact ? -2.7 : -2.85;
  const y = startY + sc * (endY - startY);

  const scrollStage: CrystalTransform['scrollStage'] =
    sc < 0.15 ? 'hero' : sc > 0.75 ? 'corner' : 'transition';

  return { scale, x, y, scrollStage };
}

export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: RectBounds,
  maxDeg = 10
): CardTilt {
  if (rect.width <= 0 || rect.height <= 0) {
    return { rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 };
  }

  const normX = clamp((clientX - rect.left) / rect.width, 0, 1);
  const normY = clamp((clientY - rect.top) / rect.height, 0, 1);

  const rotateY = (normX - 0.5) * 2 * maxDeg;
  const rotateX = -(normY - 0.5) * 2 * maxDeg;

  return {
    rotateX: Number(rotateX.toFixed(2)),
    rotateY: Number(rotateY.toFixed(2)),
    glowX: Number((normX * 100).toFixed(1)),
    glowY: Number((normY * 100).toFixed(1)),
  };
}

export function interpolateCounter(target: number, progress: number, decimals = 0): number {
  const t = clamp(progress, 0, 1);
  const eased = 1 - Math.pow(1 - t, 3);
  const raw = target * eased;
  const factor = Math.pow(10, decimals);
  return Math.round(raw * factor) / factor;
}

export function filterProjects(projects: ProjectItem[], category: WorkCategory): ProjectItem[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+\d][\d\s()-]{7,18}$/;

export function validateContactForm(values: ContactFormValues): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};

  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedPhone = values.phone.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedPhone.length > 0 && !PHONE_PATTERN.test(trimmedPhone)) {
    errors.phone = 'Enter a valid phone or WhatsApp number (e.g. +91 98204 71240).';
  }

  if (trimmedMessage.length < 12) {
    errors.message = 'Please share a brief summary of your project (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
