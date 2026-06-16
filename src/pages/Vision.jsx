import { useState } from 'react'

const tabs = ['Vision & Mission', 'How It Works', 'Current State', 'Roadmap', 'Business Model']

function Tab({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium rounded-full transition-all whitespace-nowrap ${
        active
          ? 'bg-emerald-600 text-white shadow-md'
          : 'text-gray-500 hover:text-gray-800'
      }`}
    >
      {label}
    </button>
  )
}

function Card({ children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-gray-200 bg-white p-6 shadow-sm ${className}`}>
      {children}
    </div>
  )
}

function StatBadge({ value, label }) {
  return (
    <div className="text-center p-4 rounded-xl bg-emerald-50">
      <div className="text-2xl font-bold text-emerald-600">{value}</div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </div>
  )
}

function LayerBadge({ layer }) {
  const styles = {
    bronze: 'bg-amber-100 text-amber-700 border-amber-300',
    silver: 'bg-gray-100 text-gray-600 border-gray-300',
    gold: 'bg-yellow-100 text-yellow-700 border-yellow-400',
  }
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wide ${styles[layer]}`}>
      {layer}
    </span>
  )
}

function PipelineArrow() {
  return <div className="text-gray-400 text-lg font-bold mx-2">→</div>
}

// ── Tab content ────────────────────────────────────────────────────────────────

function VisionMission() {
  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-start gap-4">
          <div className="text-3xl">🗄️</div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Our Vision</h3>
            <p className="text-gray-600 leading-relaxed">
              A trusted, centralised data infrastructure for West Africa — where structured,
              quality-validated datasets power research, policy decisions, and product development
              across the region. We are building that infrastructure starting in The Gambia,
              with an architecture designed for 16 countries from day one.
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-start gap-4">
          <div className="text-3xl">🎯</div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Our Mission</h3>
            <p className="text-gray-600 leading-relaxed">
              To collect, validate, enrich, and publish structured datasets about West African
              economies, societies, and geographies — making this data accessible to researchers,
              institutions, and technology developers through a transparent quality pipeline
              and an open catalog. The Gambia is our proving ground. West Africa is the mission.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatBadge value="Bronze→Gold" label="Quality pipeline" />
        <StatBadge value="16" label="West African countries in scope" />
        <StatBadge value="JWT" label="Secure role-based auth" />
        <StatBadge value="API" label="Programmatic access" />
      </div>

      <Card>
        <h3 className="font-bold text-gray-900 mb-2">Why We Start in The Gambia</h3>
        <p className="text-sm text-gray-600 mb-4">
          The Gambia is the smallest economy in mainland Africa — which makes it the ideal pilot.
          The market is contained enough to document comprehensively, the diaspora research community
          is engaged, and partnerships with government and NGOs are accessible. The platform, however,
          is built country-agnostic: adding a new country is a data pipeline run, not a product rebuild.
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              icon: '🗂️',
              title: 'Data is siloed',
              desc: 'Survey data, economic statistics, and geospatial records exist in separate, incompatible formats across ministries and NGOs — in every West African country.',
            },
            {
              icon: '🔍',
              title: 'No quality signal',
              desc: 'Researchers cannot easily know which datasets have been validated, when they were collected, or how reliable the methodology is.',
            },
            {
              icon: '🚧',
              title: 'No access infrastructure',
              desc: 'Without a proper API or data marketplace, organisations repeat expensive primary data collection instead of reusing existing data.',
            },
          ].map((p) => (
            <div key={p.title} className="rounded-xl bg-gray-50 p-4">
              <div className="text-2xl mb-2">{p.icon}</div>
              <div className="font-semibold text-sm text-gray-800 mb-1">{p.title}</div>
              <div className="text-xs text-gray-500">{p.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-bold text-gray-900 mb-3">The Regional Expansion Path</h3>
        <div className="space-y-3">
          {[
            { flag: '🇬🇲', country: 'The Gambia', status: 'Active — Pilot Market (data live)', color: 'text-emerald-600' },
            { flag: '🇸🇳', country: 'Senegal', status: 'Next — geographically adjacent, data collection underway', color: 'text-blue-600' },
            { flag: '🇬🇭', country: 'Ghana', status: 'Planned — strong research community, English-speaking', color: 'text-blue-400' },
            { flag: '🌐', country: 'West Africa (ECOWAS)', status: 'Long-term — 16 countries, full regional catalog with country-scoped API filters', color: 'text-gray-400' },
          ].map((r) => (
            <div key={r.country} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
              <span className="text-2xl">{r.flag}</span>
              <div>
                <div className="font-semibold text-sm text-gray-800">{r.country}</div>
                <div className={`text-xs mt-0.5 ${r.color}`}>{r.status}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function HowItWorks() {
  return (
    <div className="space-y-6">
      <Card>
        <h3 className="font-bold text-gray-900 mb-2">The Bronze → Silver → Gold Pipeline</h3>
        <p className="text-sm text-gray-500 mb-6">
          Every dataset on eBiz-Data passes through a structured quality assurance process
          before it becomes publicly accessible. The same pipeline handles data from any country.
        </p>

        <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
          <div className="text-center">
            <LayerBadge layer="bronze" />
            <p className="text-xs text-gray-500 mt-2 max-w-[100px]">Raw ingested data</p>
          </div>
          <PipelineArrow />
          <div className="text-center">
            <LayerBadge layer="silver" />
            <p className="text-xs text-gray-500 mt-2 max-w-[100px]">Validated, quality-scored</p>
          </div>
          <PipelineArrow />
          <div className="text-center">
            <LayerBadge layer="gold" />
            <p className="text-xs text-gray-500 mt-2 max-w-[100px]">Published, benchmark-enriched</p>
          </div>
        </div>

        <div className="space-y-4">
          {[
            {
              layer: 'bronze',
              title: 'Ingestion',
              desc: 'Data submitters (analysts, NGOs, government partners) upload datasets with full metadata: source organisation, collection date, methodology, reference period, and country tag.',
              role: 'Analyst / Curator',
            },
            {
              layer: 'silver',
              title: 'Validation',
              desc: 'Curators run automated validation checks: schema completeness, data type conformance, range checks, duplicate detection. A quality score (0–100) is assigned. The dataset advances to Silver on approval.',
              role: 'Curator',
            },
            {
              layer: 'gold',
              title: 'Promotion to Gold',
              desc: 'A senior curator reviews and approves the dataset for external publication. Gold datasets receive sector benchmarks and percentile rank enrichment. They appear in the public catalog, filterable by country.',
              role: 'Senior Curator / Admin',
            },
          ].map((s) => (
            <div key={s.layer} className="flex gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50">
              <LayerBadge layer={s.layer} />
              <div>
                <div className="font-semibold text-gray-800">{s.title}</div>
                <div className="text-sm text-gray-500 mt-1">{s.desc}</div>
                <div className="text-xs text-emerald-600 mt-2 font-medium">Role: {s.role}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-bold text-gray-900 mb-4">Dataset Types Supported</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            ['📈', 'Time Series', 'Economic indicators, market prices, population trends over time'],
            ['📋', 'Cross-Sectional', 'Surveys and snapshots at a single point in time'],
            ['🗓️', 'Panel / Longitudinal', 'Same subjects tracked across multiple periods'],
            ['🏛️', 'Administrative', 'Government records, tax data, business registrations'],
            ['📝', 'Survey', 'Field surveys with structured questionnaire responses'],
            ['🗺️', 'Geospatial', 'Location-referenced data with geographic coordinates'],
          ].map(([icon, type, desc]) => (
            <div key={type} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-xl mb-1">{icon}</div>
              <div className="text-sm font-semibold text-gray-800">{type}</div>
              <div className="text-xs text-gray-500 mt-1">{desc}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function CurrentState() {
  const built = [
    'Full Bronze → Silver → Gold pipeline with UI for each stage',
    'Dataset model with DatasetColumn (schema), DatasetRow (JSON data), DatasetFile (Supabase Storage)',
    'Country field on Dataset — 16 West African countries, filter-ready in API',
    'ValidationRun model: automated schema, completeness, and range checks with quality score',
    'Promotion model: curator review workflow with findings and decision',
    'Catalog: published Gold datasets with browse + detail views',
    'Taxonomy: hierarchical SectorNode and GeographyNode trees',
    'Audit log: immutable activity trail for every action',
    'Role-based access: Admin / Curator / Analyst / Viewer',
    'JWT authentication with token refresh and blacklisting',
    'Supabase Storage integration for file uploads',
    'Celery + Redis for async tasks (dev: synchronous eager mode)',
    'Email notifications for pipeline events (welcome, validation, promotion, catalog publish)',
    'Full React frontend: Dashboard, Datasets, Pipeline, Catalog, Audit, Taxonomy, Admin',
    'Custom UI component library: Table, Card, Modal, Tabs, Badge, Charts, etc.',
    'Recharts integration: BarChart, LineChart, DonutChart widgets',
    'Seed command with realistic demo data across all modules',
  ]

  const todo = [
    'Public-facing landing / marketing page (only internal tool now)',
    'Payment / data purchase checkout for external clients',
    'API key management for external consumers',
    'Geospatial data preview (map viewer)',
    'Data download quota enforcement per subscription tier',
    'Country filter UI on catalog — backend filter exists, frontend UI pending',
    'Integration layer with eBiz (eBiz consuming eBiz-Data APIs)',
    'Webhooks for external systems to subscribe to dataset updates',
    'CSV / Excel bulk upload with auto-parsing into DatasetRow',
    'Senegal and Guinea-Bissau datasets — first regional expansion',
  ]

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-bold text-emerald-600 mb-4">✅ Built</h3>
          <ul className="space-y-2">
            {built.map((item, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700">
                <span className="text-emerald-500 shrink-0 mt-0.5">•</span>
                {item}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="font-bold text-amber-600 mb-4">🔜 Not yet built</h3>
          <ul className="space-y-2">
            {todo.map((item, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700">
                <span className="text-amber-400 shrink-0 mt-0.5">○</span>
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <h3 className="font-bold text-gray-900 mb-3">Tech Stack</h3>
        <div className="flex flex-wrap gap-2">
          {['Django 4.2', 'DRF', 'PostgreSQL (Supabase)', 'JWT Auth', 'Celery', 'Redis', 'Supabase Storage', 'React 19', 'Vite 6', 'TanStack Router', 'TanStack Query', 'Tailwind 4', 'Recharts', 'Framer Motion', 'drf-spectacular'].map((t) => (
            <span key={t} className="px-3 py-1 text-xs rounded-full bg-gray-100 text-gray-700 font-medium">
              {t}
            </span>
          ))}
        </div>
      </Card>
    </div>
  )
}

function Roadmap() {
  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-500">
        eBiz-Data is at the <strong>internal demo</strong> stage — pipeline, catalog, and admin are functional.
        The country field is live on all datasets, ready for regional expansion.
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        {[
          {
            quarter: 'Q2 2025 — Completed',
            done: true,
            items: [
              'Bronze → Silver → Gold pipeline designed and built',
              'Dataset, Column, Row, File models with country field',
              'Validation + Promotion workflow with UI',
              'Catalog browse and detail',
              'Taxonomy manager (sector + geography trees)',
              'Audit log with full filtering',
              'JWT auth with role-based access control',
            ],
          },
          {
            quarter: 'Q3 2025 — In Progress',
            items: [
              'Public-facing catalog and landing page',
              'CSV / Excel bulk upload with auto-parsing',
              'API key management for external clients',
              'Payment gateway for data purchases',
              'Country filter UI on catalog browse',
            ],
          },
          {
            quarter: 'Q4 2025',
            items: [
              'Geospatial data preview (Leaflet/MapLibre map)',
              'Webhooks for downstream systems',
              'eBiz integration (serve as data backbone)',
              'Download quota enforcement',
              'Public API documentation portal',
            ],
          },
          {
            quarter: 'Q1 2026',
            items: [
              'Institutional subscriptions (NGOs, government, universities)',
              'Data submission portal for partner organisations',
              'Automated data quality alerts (anomaly detection)',
              'Time-series trend visualisation on dataset pages',
              'Export to R / Python-compatible formats',
            ],
          },
          {
            quarter: 'Q2 2026 — Regional Expansion',
            items: [
              'Senegal datasets onboarded — first cross-border catalog',
              'Guinea-Bissau data (Portuguese-speaking West Africa)',
              'Ghana — third country, GHS-denominated datasets',
              'Regional benchmarking across active countries',
              'Academic licensing programme',
            ],
          },
          {
            quarter: '2027 — Scale',
            items: [
              'Statistical analysis tools in-browser',
              'Cross-dataset join and comparison builder',
              'Real-time data streams (market prices, weather)',
              'Nigeria and Côte d\'Ivoire — largest West African markets',
              'ECOWAS-wide open data programme',
            ],
          },
        ].map((q, i) => (
          <div
            key={i}
            className={`rounded-xl border-l-4 p-4 ${q.done ? 'border-emerald-500 bg-emerald-50' : 'border-blue-400 bg-blue-50'}`}
          >
            <div className={`text-xs font-bold uppercase tracking-wide mb-2 ${q.done ? 'text-emerald-600' : 'text-blue-600'}`}>
              {q.quarter} {q.done && '✓'}
            </div>
            <ul className="space-y-1">
              {q.items.map((item, j) => (
                <li key={j} className="text-sm text-gray-700 flex gap-2">
                  <span className={q.done ? 'text-emerald-500' : 'text-blue-400'}>•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function BusinessModel() {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            icon: '🧑‍💻',
            tier: 'API Access',
            price: 'Per call / volume',
            desc: 'Developers and fintechs query Gold datasets programmatically. Filter by country, sector, or geography. Priced by API call volume or monthly data volume tier.',
            features: ['REST API access', 'Gold datasets only', 'Country-scoped filters', 'JSON / CSV responses', 'API key management'],
          },
          {
            icon: '🏢',
            tier: 'Institutional',
            price: 'Annual contract',
            desc: 'NGOs, government agencies, universities, and banks purchase bulk access for their research teams. Regional institutions get multi-country catalog access.',
            features: ['Unlimited catalog access', 'All active countries', 'All dataset types', 'Team user accounts', 'Priority support', 'Custom data requests'],
            highlight: true,
          },
          {
            icon: '📁',
            tier: 'Dataset Purchase',
            price: 'Per dataset',
            desc: 'One-time download purchase of specific datasets for targeted research without ongoing subscription.',
            features: ['Single dataset download', 'Country-tagged data', 'CSV + Excel formats', 'Permanent access', 'Full methodology notes'],
          },
        ].map((plan) => (
          <Card key={plan.tier} className={plan.highlight ? 'border-emerald-500 ring-2 ring-emerald-200' : ''}>
            <div className="text-2xl mb-2">{plan.icon}</div>
            <div className="font-bold text-gray-900">{plan.tier}</div>
            <div className="text-emerald-600 font-semibold text-sm mt-1 mb-3">{plan.price}</div>
            <p className="text-xs text-gray-500 mb-3">{plan.desc}</p>
            <ul className="space-y-1">
              {plan.features.map((f) => (
                <li key={f} className="text-xs text-gray-700 flex gap-2">
                  <span className="text-emerald-500">✓</span> {f}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <Card>
        <h3 className="font-bold text-gray-900 mb-4">Additional Revenue</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { icon: '🔬', title: 'Commissioned Data Collection', desc: 'Clients pay us to design and conduct primary data collection — surveys, geospatial mapping, enterprise census — and deliver structured, pipeline-validated datasets, scoped to any country.' },
            { icon: '📡', title: 'Data Pipeline as a Service', desc: 'We run the ingestion, validation, and quality pipeline on behalf of government ministries or regional bodies that have raw data but no infrastructure.' },
            { icon: '🤝', title: 'Development Partner Grants', desc: 'Align with IFC, AfDB, UNDP, and USAID programmes that fund data infrastructure in low-income markets — particularly for regional data initiatives.' },
            { icon: '🔗', title: 'eBiz Data Backbone', desc: 'Internal transfer pricing as eBiz (the business intelligence platform) consumes eBiz-Data APIs — cross-subsidising the infrastructure cost as both products grow.' },
          ].map((s) => (
            <div key={s.title} className="flex gap-3 p-3 rounded-xl bg-gray-50">
              <span className="text-xl">{s.icon}</span>
              <div>
                <div className="text-sm font-semibold text-gray-800">{s.title}</div>
                <div className="text-xs text-gray-500 mt-0.5">{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-bold text-gray-900 mb-3">Why Data Infrastructure Scales Well Regionally</h3>
        <div className="space-y-2">
          {[
            'Data compounds in value over time — longitudinal datasets become more valuable each year a new wave is added, across every country',
            'High switching costs once institutional clients integrate our APIs into their research and product workflows',
            'Network effects: more submitters → more datasets → more buyers → higher platform value — amplified as countries are added',
            'Regional development finance eligibility: national statistical infrastructure is a public good that qualifies for multilateral grants',
          ].map((point, i) => (
            <div key={i} className="flex gap-3 text-sm text-gray-700">
              <span className="text-emerald-500 font-bold">{i + 1}.</span>
              {point}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ── Main ───────────────────────────────────────────────────────────────────────

export default function VisionPage() {
  const [activeTab, setActiveTab] = useState(0)

  const content = [VisionMission, HowItWorks, CurrentState, Roadmap, BusinessModel]
  const ActiveContent = content[activeTab]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Minimal back nav */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="/login" className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1">
            ← Back to eBiz-Data
          </a>
          <span className="text-xs text-gray-400">Internal strategy document</span>
        </div>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white">
        <div className="max-w-5xl mx-auto px-4 py-16 text-center">
          <div className="inline-block bg-white/10 rounded-full px-4 py-1 text-sm font-medium mb-4">
            eBiz-Data — West African Data Platform
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
            Quality-validated data infrastructure<br />
            <span className="text-emerald-200">for West Africa.</span>
          </h1>
          <p className="text-emerald-100 max-w-2xl mx-auto text-base md:text-lg">
            A Bronze → Silver → Gold data pipeline that ingests raw datasets, validates quality,
            enriches with benchmarks, and publishes through an open catalog. Starting in The Gambia,
            scaling across the region.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {['🇬🇲 The Gambia (Active)', '🇸🇳 Senegal (Planned)', '🇬🇭 Ghana (Planned)', '🌍 16 Countries in Scope'].map((c) => (
              <span key={c} className="bg-white/15 rounded-full px-3 py-1 text-xs font-medium">{c}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab, i) => (
              <Tab key={tab} label={tab} active={activeTab === i} onClick={() => setActiveTab(i)} />
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <ActiveContent />
      </div>

      {/* CTA */}
      <div className="bg-emerald-600 text-white">
        <div className="max-w-5xl mx-auto px-4 py-10 text-center">
          <h2 className="text-xl font-bold mb-2">Interested in partnering or accessing data?</h2>
          <p className="text-emerald-100 text-sm mb-6">
            We are looking for data partners, institutional clients, and early adopters across
            West Africa — starting with The Gambia and expanding across the region.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/login"
              className="inline-block bg-white text-emerald-700 font-semibold px-6 py-3 rounded-xl text-sm hover:bg-emerald-50 transition-colors"
            >
              Access the Platform
            </a>
            <a
              href="/catalog"
              className="inline-block bg-emerald-500 text-white font-semibold px-6 py-3 rounded-xl text-sm hover:bg-emerald-400 transition-colors"
            >
              Browse the Catalog
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
