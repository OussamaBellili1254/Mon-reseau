import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { HomePage } from '../src/pages/HomePage';
import { AppProvider } from '../src/context/AppContext';
import { UiProvider } from '../src/context/UiContext';
import { translate } from '../src/lib/translation';
import { formatPrice } from '../src/lib/utils';

function renderAt(path: string) {
  window.history.replaceState({}, '', path);
  return render(<App />);
}

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : /\.(tsx?|jsx?)$/.test(entry.name) ? [path] : [];
  });
}

describe('MON RÉSEAU public and admin workflows', () => {
  it('renders the home page, advances the featured-property carousel, and saves a favorite', async () => {
    const user = userEvent.setup();
    renderAt('/');

    expect(await screen.findByRole('heading', { level: 1, name: /Votre projet immobilier commence ici/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Villa Jasmin/i })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Biens suivants' }));
    await waitFor(() => expect(screen.queryByRole('heading', { name: /Villa Jasmin/i })).toBeNull());
    expect(screen.getByRole('heading', { name: /Appartement Le Belvédère/i })).toBeTruthy();

    await user.click(screen.getAllByRole('button', { name: 'Ajouter aux favoris' })[0]);
    await user.click(screen.getByRole('link', { name: /Favoris/ }));
    expect(await screen.findByRole('heading', { name: /Appartement Le Belvédère/i })).toBeTruthy();
  });

  it('automatically rotates featured listings and honours manual pause controls', async () => {
    vi.useFakeTimers();
    const view = render(<MemoryRouter><UiProvider><AppProvider><HomePage /></AppProvider></UiProvider></MemoryRouter>);
    expect(screen.getByRole('heading', { name: /Villa Jasmin/i })).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(5500); });
    expect(screen.queryByRole('heading', { name: /Villa Jasmin/i })).toBeNull();
    expect(screen.getByRole('heading', { name: /Appartement Le Belvédère/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Mettre en pause la sélection' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(5500); });
    expect(screen.getByRole('heading', { name: /Appartement Le Belvédère/i })).toBeTruthy();
    view.unmount();
    vi.useRealTimers();
  });

  it('applies catalog transaction filters to published listings', async () => {
    const user = userEvent.setup();
    renderAt('/biens?transaction=rent');

    await waitFor(() => expect((screen.getByLabelText('Je souhaite') as HTMLSelectElement).value).toBe('rent'));
    expect(screen.getByRole('heading', { name: 'Appartement Le Belvédère' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Villa Jasmin/i })).toBeNull();

    await user.selectOptions(screen.getByLabelText('Je souhaite'), 'sale');
    expect(await screen.findByRole('heading', { name: /Villa Jasmin/i })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Appartement Le Belvédère' })).toBeNull();
  });

  it('keeps the current page while switching language and sets Arabic RTL direction', async () => {
    const user = userEvent.setup();
    renderAt('/contact');

    await screen.findByRole('heading', { name: 'Faisons connaissance.' });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Choisir la langue' }), 'ar');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(window.location.pathname).toBe('/contact');
    expect(screen.getByRole('heading', { level: 1, name: /لنتعرف على بعضنا/i })).toBeTruthy();
  });

  it('validates and saves public contact and owner submissions in local mode', async () => {
    const user = userEvent.setup();
    const contactPage = renderAt('/contact');

    await user.type(await screen.findByLabelText(/Nom complet/), 'Safa Ben Ali');
    await user.type(screen.getByLabelText(/Adresse e-mail/), 'safa@example.tn');
    await user.type(screen.getByLabelText('Téléphone *'), '+216 20 123 456');
    await user.selectOptions(screen.getByLabelText('Sujet *'), 'buy');
    await user.type(screen.getByLabelText(/Votre message/), 'Je souhaite échanger au sujet de vos biens disponibles à Tunis.');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Envoyer le message' }));
    expect(await screen.findByRole('heading', { name: 'Merci de nous avoir écrit.' })).toBeTruthy();
    contactPage.unmount();

    const ownerPage = renderAt('/vendre');
    await user.type(await screen.findByLabelText(/Nom complet/), 'Amira Ben Salem');
    await user.type(screen.getByLabelText(/Adresse e-mail/), 'amira@example.tn');
    await user.type(screen.getByLabelText('Téléphone *'), '+216 21 234 567');
    await user.type(screen.getByLabelText('Ville *'), 'Tunis');
    await user.type(screen.getByLabelText('Adresse \/ quartier *'), 'La Marsa');
    await user.selectOptions(screen.getByLabelText('Type de bien *'), 'villa');
    await user.type(screen.getByLabelText(/Description de votre bien/), 'Villa familiale avec jardin, terrasse et vue dégagée.');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Envoyer ma demande' }));
    expect(await screen.findByRole('heading', { name: 'Merci pour votre confiance.' })).toBeTruthy();
    ownerPage.unmount();

    renderAt('/admin');
    await user.click(await screen.findByRole('button', { name: /Ouvrir le tableau de bord démo/i }));
    await user.click(await screen.findByRole('button', { name: /Demandes reçues/ }));
    expect(await screen.findByText('Safa Ben Ali')).toBeTruthy();
    expect(await screen.findByText('Amira Ben Salem')).toBeTruthy();
  });

  it('protects the admin demo to local development and lets an admin create a property', async () => {
    const user = userEvent.setup();
    renderAt('/admin');

    await user.click(await screen.findByRole('button', { name: /Ouvrir le tableau de bord démo/i }));
    await user.click(await screen.findByRole('button', { name: /Biens immobiliers/ }));
    await user.click(screen.getByRole('button', { name: /Ajouter un bien/ }));

    await user.type(screen.getByLabelText('Titre de l’annonce *'), 'Appartement de test à Ariana');
    await user.type(screen.getByLabelText('Référence *'), 'MR-TEST-001');
    await user.type(screen.getByLabelText('Prix (DT) *'), '249000');
    await user.type(screen.getByLabelText('Ville *'), 'Ariana');
    await user.type(screen.getByLabelText('Description *'), 'Appartement lumineux avec deux chambres et une terrasse agréable.');
    await user.click(screen.getByRole('button', { name: /Enregistrer le bien/ }));

    expect(await screen.findByText('Appartement de test à Ariana')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Publier' }));
    await user.click(screen.getByRole('link', { name: /MON RÉSEAU — Agence immobilière/ }));
    expect(await screen.findByRole('heading', { level: 1, name: /Votre projet immobilier commence ici/i })).toBeTruthy();
    const primaryNav = screen.getByRole('navigation', { name: 'Navigation principale' });
    await user.click(within(primaryNav).getByRole('link', { name: 'Nos biens' }));
    expect(await screen.findByRole('heading', { name: 'Appartement de test à Ariana' })).toBeTruthy();
  });

  it('has translations for all literal UI keys and locale-aware monthly prices', () => {
    const files = sourceFiles(join(process.cwd(), 'src'));
    const code = files.map((file) => readFileSync(file, 'utf8')).join('\n');
    const referenced = new Set(Array.from(code.matchAll(/\bt\(\s*(['"])([^'"]+)\1\s*\)/g), (match) => match[2]));
    const dictionary = readFileSync(join(process.cwd(), 'src/lib/translation.ts'), 'utf8');
    const available = new Set(Array.from(dictionary.matchAll(/^\s*([A-Za-z][A-Za-z0-9_]*): \{ fr:/gm), (match) => match[1]));
    const missing = Array.from(referenced).filter((key) => !available.has(key));
    expect(missing).toEqual([]);
    expect(translate('en', 'nextFeatured')).toBe('Next properties');
    expect(translate('ar', 'nextFeatured')).toBe('العقارات التالية');
    expect(formatPrice(1850, 'TND', 'en-TN', 'rent')).toContain('/ month');
    expect(formatPrice(1850, 'TND', 'ar-TN', 'rent')).toContain('شهر');
  });
});
