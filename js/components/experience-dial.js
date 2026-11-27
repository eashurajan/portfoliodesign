const TOTAL_EXPERIENCE_YEARS = 3.8;
const MONTHS_PER_YEAR = 12;
const TOTAL_MONTHS = TOTAL_EXPERIENCE_YEARS * MONTHS_PER_YEAR; // 45.6 months
const MILESTONE_MONTHS = 12; // April 2023 – April 2024

const DEFAULT_STROKE_RGB = { r: 219, g: 223, b: 230 }; // #DBDFE6
const ACTIVE_STROKE_RGB = { r: 0, g: 0, b: 0 }; // #000000

const WORK_EXPERIENCE_DATA = [
  {
    id: 'blazon',
    company: 'Blazon',
    role: 'UI UX Designer',
    duration: 'April 2023 – April 2024',
    experienceYears: 1,
    startMonth: 0,
    endMonth: 12,
    description:
      'I began my career as a solo designer at Blazon, a digital marketing company, where I handled end-to-end design needs including websites, social media creatives, video editing, and brand identity assets, while also designing user-friendly websites that maintained consistency across brand identities through simple design systems. I collaborated directly with clients to translate their business goals into effective visual communication strategies. This role gave me a strong foundation in managing diverse design projects independently while ensuring creativity and brand alignment.'
  },
  {
    id: 'codesculpt',
    company: 'CodeSculpt Innovation Pvt. Ltd.',
    role: 'Product Designer',
    duration: 'April 2024 – Present',
    experienceYears: 2.8,
    startMonth: 12,
    endMonth: TOTAL_MONTHS,
    description:
      'I worked at codesculpt, a service-based company, where I managed fintech and CRM modules, contributed to scalable design systems, designed game cards and animations for skill-based gaming apps, and played a key role in enhancing the in-house feedback system while creating a buddy module to support new employees. I collaborated closely with cross-functional teams to deliver user-centered solutions that improved overall efficiency and engagement. My contributions consistently added value by ensuring design consistency, fostering innovation, and streamlining user experiences across multiple domains.'
  }
];

const YEARS = [
  { label: '2023', angleDeg: 180, milestoneMonth: 0.01 },
  { label: '2024', angleDeg: 135, milestoneMonth: 12 },
  { label: '2025', angleDeg: 90, milestoneMonth: 24 },
  { label: '2026', angleDeg: 45, milestoneMonth: 36 },
  { label: '2027', angleDeg: 0, milestoneMonth: 48 }
];

function interpolateStrokeColor(fraction) {
  const t = Math.max(0, Math.min(1, fraction));
  if (t === 0) return '#DBDFE6';
  if (t === 1) return '#000000';

  const r = Math.round(DEFAULT_STROKE_RGB.r + (ACTIVE_STROKE_RGB.r - DEFAULT_STROKE_RGB.r) * t);
  const g = Math.round(DEFAULT_STROKE_RGB.g + (ACTIVE_STROKE_RGB.g - DEFAULT_STROKE_RGB.g) * t);
  const b = Math.round(DEFAULT_STROKE_RGB.b + (ACTIVE_STROKE_RGB.b - DEFAULT_STROKE_RGB.b) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

window.initExperienceDial = function initExperienceDial() {
  const section = document.getElementById('experience');
  const svg = document.getElementById('experience-dial-svg');
  const companyEl = document.getElementById('exp-company');
  const roleEl = document.getElementById('exp-role');
  const durationEl = document.getElementById('exp-duration');
  const descEl = document.getElementById('exp-desc');
  const contentBox = document.getElementById('exp-content');

  if (!section || !svg || !companyEl || !roleEl || !durationEl || !descEl || !contentBox) {
    return null;
  }

  const cx = 450;
  const cy = 460;
  const innerR = 385;
  const outerR = 415;
  const majorOuterR = 425;
  const yearR = 448;
  const totalTicks = 48;

  const ns = 'http://www.w3.org/2000/svg';
  svg.replaceChildren();
  const tickElements = [];

  for (let i = 0; i <= totalTicks; i++) {
    const angleDeg = 180 - (i / totalTicks) * 180;
    const rad = (angleDeg * Math.PI) / 180;
    const isMajor = i % 12 === 0;
    const r2 = isMajor ? majorOuterR : outerR;

    const x1 = cx + innerR * Math.cos(rad);
    const y1 = cy - innerR * Math.sin(rad);
    const x2 = cx + r2 * Math.cos(rad);
    const y2 = cy - r2 * Math.sin(rad);

    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', x1.toFixed(2));
    line.setAttribute('y1', y1.toFixed(2));
    line.setAttribute('x2', x2.toFixed(2));
    line.setAttribute('y2', y2.toFixed(2));
    line.classList.add('experience-dial__tick');
    if (isMajor) line.classList.add('experience-dial__tick--major');
    line.style.stroke = '#DBDFE6';
    svg.appendChild(line);
    tickElements.push(line);
  }

  const yearElements = [];

  YEARS.forEach((yr) => {
    const rad = (yr.angleDeg * Math.PI) / 180;
    const x = cx + yearR * Math.cos(rad);
    const y = cy - yearR * Math.sin(rad);

    const text = document.createElementNS(ns, 'text');
    text.setAttribute('x', x.toFixed(2));
    text.setAttribute('y', y.toFixed(2));
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'central');
    text.classList.add('experience-dial__year');
    text.textContent = yr.label;
    svg.appendChild(text);
    yearElements.push({ el: text, milestoneMonth: yr.milestoneMonth });
  });

  let currentCompanyIndex = -1;
  let activeContentTween = null;

  function applyCompanyContent(index, animate) {
    const exp = WORK_EXPERIENCE_DATA[index];
    if (!exp) return;

    const updateDOM = () => {
      companyEl.textContent = exp.company;
      roleEl.textContent = exp.role;
      durationEl.textContent = exp.duration;
      descEl.textContent = exp.description;
    };

    const canAnimate =
      animate &&
      typeof gsap !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (activeContentTween) {
      activeContentTween.kill();
      activeContentTween = null;
    }

    if (canAnimate) {
      activeContentTween = gsap.to(contentBox, {
        opacity: 0,
        duration: 0.14,
        ease: 'power1.out',
        onComplete: () => {
          updateDOM();
          activeContentTween = gsap.to(contentBox, {
            opacity: 1,
            duration: 0.22,
            ease: 'power2.out',
            onComplete: () => {
              activeContentTween = null;
            }
          });
        }
      });
    } else {
      contentBox.style.opacity = '1';
      updateDOM();
    }
  }

  function updateTimeline(progress, animateContent = true) {
    const clampedProgress = Math.max(0, Math.min(1, progress));
    const elapsedExperience = clampedProgress * TOTAL_EXPERIENCE_YEARS;
    const monthProgress = elapsedExperience * MONTHS_PER_YEAR; // 0 .. 45.6

    // Update monthly stroke colours (#DBDFE6 -> #000000)
    for (let i = 0; i <= totalTicks; i++) {
      let fraction = 0;
      if (i === 0) {
        fraction = monthProgress > 0 ? 1 : 0;
      } else {
        fraction = Math.max(0, Math.min(1, monthProgress - (i - 1)));
      }
      const strokeColor = interpolateStrokeColor(fraction);
      if (tickElements[i].dataset.stroke !== strokeColor) {
        tickElements[i].dataset.stroke = strokeColor;
        tickElements[i].style.stroke = strokeColor;
      }
    }

    // Update year label colours when each year milestone is completed
    for (let i = 0; i < yearElements.length; i++) {
      const { el, milestoneMonth } = yearElements[i];
      el.classList.toggle('is-completed', monthProgress >= milestoneMonth);
    }

    // Synchronise company content at the 12-month milestone (April 2024)
    const targetCompanyIndex = monthProgress >= MILESTONE_MONTHS ? 1 : 0;
    if (targetCompanyIndex !== currentCompanyIndex) {
      currentCompanyIndex = targetCompanyIndex;
      applyCompanyContent(targetCompanyIndex, animateContent);
    }
  }

  // Initialize at progress 0 (Blazon, all strokes #DBDFE6)
  updateTimeline(0, false);

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    updateTimeline(1, false);
    return null;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const scrollTriggerInstance = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => (window.innerWidth <= 768 ? '+=1400' : '+=2200'),
    pin: true,
    scrub: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      updateTimeline(self.progress, true);
    }
  });

  const handleWindowLoad = () => {
    ScrollTrigger.refresh();
  };
  window.addEventListener('load', handleWindowLoad, { once: true });

  return () => {
    window.removeEventListener('load', handleWindowLoad);
    if (activeContentTween) {
      activeContentTween.kill();
    }
    scrollTriggerInstance.kill();
  };
};
