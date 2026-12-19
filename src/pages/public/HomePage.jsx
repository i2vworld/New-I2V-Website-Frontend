import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Smartphone, BarChart3, Users, MapPinned, Mail, Phone } from 'lucide-react';
import services from '../../content/premiumHomepageServices';
import { heroSlides, heroTextSets } from '../../content/heroSlides';
import { HeroCarousel } from '../../components/public/HeroCarousel';
import { WhatsAppIcon } from '../../components/public/WhatsAppIcon';
import { company } from '../../content/company';
import { useReferenceMetadata } from '../../lib/useReferenceMetadata';
import transformationFramework from '../../assets/homepage/transformation-framework.webp';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) {
      return undefined;
    }

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReduced(event.matches);

    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, []);

  return reduced;
}

const proofStats = [
  { value: 10, suffix: '+', label: 'YEARS OF EXECUTION' },
  { value: 1000, suffix: '+', label: 'FIELD OFFICERS' },
  { value: 22, suffix: '', label: 'STATES' },
  { value: 360, suffix: '\u00B0', label: 'STRATEGY TO EXECUTION' },
];

function AnimatedStats() {
  const sectionRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState(reducedMotion ? 1 : 0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      hasAnimated.current = true;
      setProgress(1);
      return undefined;
    }

    if (hasAnimated.current) {
      return undefined;
    }

    const section = sectionRef.current;
    if (!section) {
      return undefined;
    }

    if (typeof IntersectionObserver === 'undefined') {
      hasAnimated.current = true;
      setProgress(1);
      return undefined;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimated.current) {
          return;
        }

        hasAnimated.current = true;
        observer.disconnect();

        const duration = 2400;
        const start = performance.now();

        const tick = (now) => {
          const elapsed = now - start;
          const t = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);

          setProgress(eased);

          if (t < 1) {
            frame = requestAnimationFrame(tick);
          }
        };

        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="ph-proof">
      {proofStats.map((stat) => {
        const current = Math.round(1 + (stat.value - 1) * progress);
        const finalValue = `${stat.value.toLocaleString('en-US')}${stat.suffix}`;

        return (
          <div key={stat.label}>
            <strong aria-label={finalValue}>
              {current.toLocaleString('en-US')}
              {stat.suffix}
            </strong>
            <span>{stat.label}</span>
          </div>
        );
      })}
    </section>
  );
}

export default function Home() {
  useReferenceMetadata();
  const [active, setActive] = useState(0);
  const [heroSlide, setHeroSlide] = useState(0);
  const activeHeroText =
    heroTextSets[heroSlides[heroSlide]?.textSet] ?? heroTextSets.pillars;

  return (
    <>
      <section id="top" className="ph-hero ph-hero-with-framework">
        <div className="ph-hero-grid" />
        <div className="ph-hero-glow" />
        <div className="ph-hero-copy">
          <div className="ph-hero-copy__text" key={activeHeroText.id}>
            <span className="ph-eyebrow">{activeHeroText.label}</span>
            <h1 className={activeHeroText.compact ? 'ph-hero-title--compact' : undefined}>
              {activeHeroText.headline.map((part, index) => (
                <React.Fragment key={`${activeHeroText.id}-${index}`}>
                  {part.emphasis ? (
                    <em>{part.text}</em>
                  ) : part.nowrap ? (
                    <span className="ph-hero-nowrap">{part.text}</span>
                  ) : (
                    part.text
                  )}
                  {part.break ? <br /> : null}
                </React.Fragment>
              ))}
            </h1>
            <p className="ph-hero-lead">{activeHeroText.description}</p>
            <p className="ph-hero-sub">{activeHeroText.supporting}</p>
          </div>
          <div className="ph-actions">
            <a href="#services" className="ph-btn ph-red">Explore our services <ArrowRight /></a>
            <a href="#contact" className="ph-btn ph-ghost">Start a conversation</a>
          </div>
        </div>

        <div className="ph-hero-framework-wrap" aria-label="I2V integrated transformation framework">
          <div className="ph-framework-halo" />
          <HeroCarousel
            slides={heroSlides}
            label="I2V integrated transformation framework"
            interval={6000}
            onActiveChange={setHeroSlide}
          />
        </div>
      </section>

      <AnimatedStats />

      <section className="ph-gap">
        <div className="ph-section-tag">THE EXECUTION GAP</div>
        <div className="ph-gap-grid">
          <div><h2>The Strategy May Be Clear.<br /><em>The Execution Gap</em> Is Where Growth Is Lost.</h2></div>
          <div>
            <p>In field-led agri markets, performance often drops between the corporate plan and the last mile. I2V connects strategy, people, process, technology and on-ground governance so the original business intent survives all the way to execution.</p>
            <div className="ph-bridge">STRATEGY <i /> PEOPLE <i /> PROCESS <i /> TECHNOLOGY <i /> DATA</div>
            <strong>Execution discipline is the real competitive advantage.</strong>
          </div>
        </div>
      </section>

      <section id="services" className="ph-services">
        <div className="ph-section-tag">WHAT WE DO</div>
        <h2>One Partner Across <em>Consulting, Capability</em> and Execution</h2>
        <div className="ph-service-grid">
          <div className="ph-service-nav">
            {services.map((s, i) => <button className={active === i ? 'ph-active' : ''} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} key={s[0]}><span>{s[0]}</span>{s[1]}<ChevronRight /></button>)}
          </div>
          <div className="ph-service-detail">
            <span className="ph-big-no">{services[active][0]}</span>
            <h3>{services[active][1]}</h3>
            <p>{services[active][2]}</p>
            <div className="ph-capabilities">{services[active][3].split(' • ').map(x => <span key={x}>{x}</span>)}</div>
            <a href="#contact">Explore service <ArrowRight size={17} /></a>
          </div>
        </div>
      </section>

      <section className="ph-phygital">
        <div className="ph-section-tag ph-light">SIGNATURE CAPABILITY</div>
        <h2>PHYSICAL PRESENCE.<br /><em>DIGITAL INTELLIGENCE.</em><br />ONE MEASURABLE SYSTEM.</h2>
        <div className="ph-phy-grid">
          <div className="ph-world"><h3>PHYSICAL WORLD</h3><div className="ph-nodes"><span><Users />Farmer</span><span><MapPinned />Field Officer</span><span>Retailer</span><span>Distributor</span><span>Farm</span><span>Drone</span></div></div>
          <div className="ph-pulse">↕<b>PHYGITAL<br />EXECUTION</b>↓</div>
          <div className="ph-world"><h3>DIGITAL INTELLIGENCE</h3><div className="ph-nodes"><span><Smartphone />Mobile</span><span>Campaigns</span><span>Geo Data</span><span><BarChart3 />Dashboards</span><span>Analytics</span><span>AI</span></div></div>
        </div>
        <div className="ph-impact">MEASURABLE BUSINESS IMPACT <ArrowRight /></div>
      </section>

      <section className="ph-journey">
        <div className="ph-section-tag">HOW I2V CREATES VALUE</div>
        <h2>A Structured Path from <em>Opportunity to Outcome</em></h2>
        <div className="ph-steps">{[
          ['01', 'DIAGNOSE', 'Understand market, customer, channel and execution reality.'],
          ['02', 'DESIGN', 'Define priorities, solutions, roles and success measures.'],
          ['03', 'MOBILISE', 'Deploy people, capability, SOPs and technology.'],
          ['04', 'EXECUTE', 'Run programmes with disciplined governance.'],
          ['05', 'IMPROVE', 'Use field intelligence to correct course and scale.']
        ].map(s => <div key={s[0]}><b>{s[0]}</b><h3>{s[1]}</h3><p>{s[2]}</p></div>)}</div>
      </section>

      <section className="ph-triangle-section">
        <div className="ph-triangle-copy">
          <div className="ph-section-tag ph-light">I2V TRANSFORMATION MODEL</div>
          <h2>Product × Process × People</h2>
          <p>Sustainable transformation happens when market-fit products, disciplined processes and capable people move together—enabled by technology and execution intelligence.</p>
          <Link className="ph-btn ph-red" to="/assessment">Take the I2V Transformation Assessment <ArrowRight /></Link>
        </div>
        <div className="ph-triangle-framework-mini"><img src={transformationFramework} alt="Product Process People transformation model" loading="lazy" decoding="async" /></div>
      </section>

      <section id="about-us" className="ph-why">
        <div><div className="ph-section-tag">WHY I2V</div><h2>Built for Organisations That Need <em>More Than Recommendations.</em></h2></div>
        <div className="ph-why-list">{['Deep agri-market experience', 'Strategy-to-execution ownership', 'Science of execution', 'People, process and technology together', 'Scale with field control', 'A dependable delivery culture'].map((x, i) => <div key={x}><span>0{i + 1}</span><h3>{x}</h3></div>)}</div>
      </section>

      <section className="ph-about">
        <div className="ph-about-big">2015<span>FOUNDED</span></div>
        <div><div className="ph-section-tag ph-light">ABOUT I2V</div><h2>Where Strategic Thinking Meets the <em>Reality of the Market.</em></h2><p>I2V Consultancy helps agri-businesses convert ideas into measurable business value across go-to-market strategy, digital transformation, talent deployment, capability building, campaigns, field programmes and drone-enabled services.</p><div className="ph-mini-proof"><b>1,000+<small>FIELD OFFICERS</small></b><b>22<small>STATES</small></b><b>INDIA<small>WIDE EXECUTION</small></b></div></div>
      </section>

      <section id="insights" className="ph-insights">
        <div className="ph-section-tag">INSIGHTS</div><h2>Practical Insights for <em>Agri-Business Leaders</em></h2>
        <div className="ph-cards">{[['GO-TO-MARKET', 'From Market Potential to Market Performance'], ['FIELD EXECUTION', 'Why Last-Mile Visibility Is the Missing Link'], ['DIGITAL TRANSFORMATION', 'Start with Decisions, Not Tools']].map(c => <article key={c[0]}><span>{c[0]}</span><h3>{c[1]}</h3><p>Perspectives, frameworks and on-ground lessons for sharper market choices and stronger execution.</p><a href="#contact">Read insight <ArrowRight size={16} /></a></article>)}</div>
      </section>

      <section id="contact" className="ph-final-cta">
        <span>FROM IDEA TO VALUE</span>
        <h2>READY TO TURN YOUR NEXT GROWTH IDEA INTO <em>MEASURABLE MARKET IMPACT?</em></h2>
        <p>Let us discuss the market, execution, capability or digital challenge holding back your next stage of growth.</p>
        <div className="ph-final-cta__contact" aria-label={`${company.name} contact details`}>
          <a href={`tel:${company.phoneHref}`}>
            <Phone size={15} aria-hidden="true" />
            {company.phone}
          </a>
          <a href={`mailto:${company.email}`}>
            <Mail size={15} aria-hidden="true" />
            {company.email}
          </a>
        </div>
        <div className="ph-actions ph-final-cta__actions">
          <a className="ph-btn ph-red" href={`mailto:${company.email}`}>
            Email i2v <ArrowRight aria-hidden="true" />
          </a>
          <a className="ph-btn ph-ghost" href={`tel:${company.phoneHref}`}>
            <Phone size={16} aria-hidden="true" /> Call now
          </a>
          <a
            className="ph-btn ph-whatsapp"
            href={company.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon size={17} /> WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
