import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import MFacts, { COMPANY_FACTS } from './MFacts/MFacts.jsx';
import MStandard from './MStandard/MStandard.jsx';
import MWorkedExample from './MWorkedExample/MWorkedExample.jsx';
import MDisclosure from './MDisclosure/MDisclosure.jsx';
import MOutcome from './MOutcome/MOutcome.jsx';
import MExpect from './MExpect/MExpect.jsx';

/**
 * The proof-module foundation (Phase 2 §7.6, Phase 4 Step 1): the
 * modules render their specified anatomy, M-Facts carries the company's
 * registered facts, and M-Outcome renders ZERO DOM output without real
 * permitted material (D4/D5 claim discipline).
 */

const wrap = (node) => render(<MemoryRouter>{node}</MemoryRouter>);

describe('M-Facts', () => {
  it('carries the registered company facts', () => {
    expect(COMPANY_FACTS).toEqual([
      { label: 'Entity', value: 'Valida MB' },
      { label: 'Company code', value: '308123132' },
      { label: 'Registered', value: '7 September 2026' },
      { label: 'Founder', value: 'Shervin Fallahdoust' },
    ]);
    wrap(<MFacts />);
    expect(screen.getByText('308123132')).toBeTruthy();
    expect(screen.getByText('Shervin Fallahdoust')).toBeTruthy();
  });
});

describe('M-Standard', () => {
  it('renders the statement, clauses, gates, link — and always the Limits line', () => {
    wrap(
      <MStandard
        statement="A published engineering standard."
        clauses={[{ title: 'Gates', text: 'Nothing ships past a failed gate.' }]}
        gates={[{ label: 'Gates', figure: '13' }]}
        limits="The standard covers what we control; it cannot promise outcomes outside it."
        standardHref="/how-we-build"
      />,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'A published engineering standard.' })).toBeTruthy();
    expect(screen.getByText('Nothing ships past a failed gate.')).toBeTruthy();
    expect(screen.getByText('13')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Read the standard/ })).toBeTruthy();
    expect(screen.getByText(/cannot promise outcomes/)).toBeTruthy();
  });
});

describe('M-Worked-example', () => {
  it('renders stages with their verifiable artefacts, and nothing when empty', () => {
    const { container } = wrap(
      <MWorkedExample
        stages={[{ label: 'Stage 1', text: 'Published the policy.', artefact: 'v=DMARC1; p=none' }]}
      />,
    );
    expect(screen.getByText('v=DMARC1; p=none')).toBeTruthy();
    expect(container.querySelectorAll('li')).toHaveLength(1);
    const empty = wrap(<MWorkedExample stages={[]} />);
    expect(empty.container.innerHTML).toBe('');
  });
});

describe('M-Disclosure', () => {
  it('routes to Disclosure and security.txt with the honest scope sentence', () => {
    wrap(<MDisclosure />);
    expect(screen.getByRole('heading', { name: 'Found a vulnerability?' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Disclosure/ }).getAttribute('href')).toBe('/disclosure');
    expect(screen.getByRole('link', { name: /security\.txt/ }).getAttribute('href')).toBe(
      '/.well-known/security.txt',
    );
    expect(screen.getByText(/Built by Valida badge/)).toBeTruthy();
  });
});

describe('M-Outcome — shipped empty by law', () => {
  it('renders zero DOM output without an outcome', () => {
    const { container } = wrap(<MOutcome />);
    expect(container.innerHTML).toBe('');
  });

  it('renders figure, context and source note when real material is supplied', () => {
    wrap(<MOutcome outcome={{ figure: '42', context: 'Things improved.', sourceNote: 'With permission.' }} />);
    expect(screen.getByText('42')).toBeTruthy();
    expect(screen.getByText('Things improved.')).toBeTruthy();
    expect(screen.getByText('With permission.')).toBeTruthy();
  });
});

describe('M-Expect', () => {
  it('renders the three decided facts and invents none', () => {
    wrap(
      <MExpect
        who="The Valida security team reads every enquiry."
        when="We reply within two business days."
        next="We agree the first step together."
      />,
    );
    expect(screen.getByText('Who reads it')).toBeTruthy();
    expect(screen.getByText('We reply within two business days.')).toBeTruthy();
    expect(screen.getByText('What happens next')).toBeTruthy();
  });
});
