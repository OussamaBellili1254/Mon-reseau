import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { seedProperties, seedTestimonials, defaultSettings } from '../data/properties';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { persist, propertyFromRow, propertyToRow, readStored, slugify } from '../lib/utils';
import type { Customer, Inquiry, OwnerSubmission, Property, Testimonial, WebsiteSettings } from '../types';
import { watermarkImage } from '../lib/watermark';

interface AppContextValue {
  properties: Property[];
  inquiries: Inquiry[];
  testimonials: Testimonial[];
  settings: WebsiteSettings;
  ownerSubmissions: OwnerSubmission[];
  customers: Customer[];
  loading: boolean;
  backendMode: 'supabase' | 'local';
  refreshPublicData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  clearAdminData: () => void;
  saveProperty: (property: Property, files?: File[]) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  addInquiry: (inquiry: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  updateInquiry: (id: string, updates: Partial<Inquiry>) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  addOwnerSubmission: (submission: Omit<OwnerSubmission, 'id' | 'createdAt' | 'status' | 'imagePaths'>, files?: File[]) => Promise<void>;
  updateOwnerSubmission: (id: string, updates: Partial<OwnerSubmission>) => Promise<void>;
  saveTestimonial: (testimonial: Testimonial) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  saveSettings: (settings: WebsiteSettings) => Promise<void>;
  subscribeNewsletter: (email: string) => Promise<void>;
}

const StoreContext = createContext<AppContextValue | null>(null);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LS = { properties: 'mr-properties-v1', inquiries: 'mr-inquiries-v1', testimonials: 'mr-testimonials-v1', settings: 'mr-settings-v1', owners: 'mr-owner-submissions-v1', customers: 'mr-customers-v1' };
const demoStorageEnabled = import.meta.env.DEV && !isSupabaseConfigured;

function rowToInquiry(row: any): Inquiry {
  return { id: row.id, fullName: row.full_name, email: row.email || '', phone: row.phone || '', subject: row.subject || row.inquiry_type || 'Demande d’information', message: row.message || '', propertyId: row.property_id || undefined, customerId: row.customer_id || undefined, propertyTitle: row.properties?.title || row.property_title || undefined, type: row.inquiry_type || 'contact', status: row.status || 'new', createdAt: row.created_at || new Date().toISOString() };
}
function rowToCustomer(row: any): Customer {
  return { id: row.id, fullName: row.full_name || '', email: row.email || '', phone: row.phone || '', createdAt: row.created_at || new Date().toISOString(), inquiryCount: Number(row.inquiry_count || 0) };
}
function rowToTestimonial(row: any): Testimonial {
  return { id: row.id, name: row.customer_name || row.name || '', role: row.role || '', quote: row.review || row.quote || '', rating: row.rating || 5, date: row.review_date || row.created_at || new Date().toISOString(), avatar: row.avatar_url || row.avatar || '', published: row.is_published ?? row.published ?? false };
}
function settingsFromRow(row: any): WebsiteSettings {
  return {
    ...defaultSettings,
    agencyName: defaultSettings.agencyName, logoUrl: row.logo_url || '', slogan: defaultSettings.slogan,
    phone: row.phone || defaultSettings.phone, whatsapp: row.whatsapp || defaultSettings.whatsapp, email: row.email || defaultSettings.email,
    address: row.address || defaultSettings.address, businessHours: row.business_hours || defaultSettings.businessHours,
    facebook: row.facebook_url || '', instagram: row.instagram_url || '', linkedin: row.linkedin_url || '',
    heroTitle: row.hero_title || defaultSettings.heroTitle, heroSubtitle: row.hero_subtitle || defaultSettings.heroSubtitle,
    aboutText: row.about_text || row.description || defaultSettings.aboutText,
    primaryColor: defaultSettings.primaryColor, accentColor: defaultSettings.accentColor,
    experienceYears: Number(row.experience_years || defaultSettings.experienceYears),
    satisfiedClients: Number(row.satisfied_clients || defaultSettings.satisfiedClients), transactionsCompleted: Number(row.transactions_completed || defaultSettings.transactionsCompleted),
    seoTitle: row.seo_title || defaultSettings.seoTitle, seoDescription: row.seo_description || defaultSettings.seoDescription,
  };
}
function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Impossible de préparer cette photo pour l’aperçu local.'));
    reader.onerror = () => reject(new Error('Impossible de préparer cette photo pour l’aperçu local.'));
    reader.readAsDataURL(blob);
  });
}

function settingsToRow(settings: WebsiteSettings) {
  return {
    key: 'main', agency_name: defaultSettings.agencyName, logo_url: settings.logoUrl || null, slogan: defaultSettings.slogan, phone: settings.phone, whatsapp: settings.whatsapp,
    email: settings.email, address: settings.address, business_hours: settings.businessHours,
    facebook_url: settings.facebook, instagram_url: settings.instagram, linkedin_url: settings.linkedin,
    hero_title: settings.heroTitle, hero_subtitle: settings.heroSubtitle, about_text: settings.aboutText,
    primary_color: defaultSettings.primaryColor, accent_color: defaultSettings.accentColor, experience_years: settings.experienceYears,
    satisfied_clients: settings.satisfiedClients, transactions_completed: settings.transactionsCompleted,
    seo_title: settings.seoTitle, seo_description: settings.seoDescription,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(() => isSupabaseConfigured ? [] : demoStorageEnabled ? readStored(LS.properties, seedProperties) : seedProperties);
  const [inquiries, setInquiries] = useState<Inquiry[]>(() => demoStorageEnabled ? readStored(LS.inquiries, []) : []);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => isSupabaseConfigured ? [] : demoStorageEnabled ? readStored(LS.testimonials, seedTestimonials) : seedTestimonials);
  const [settings, setSettings] = useState<WebsiteSettings>(() => {
    if (!demoStorageEnabled) return defaultSettings;
    const stored = readStored<Partial<WebsiteSettings>>(LS.settings, {});
    return { ...defaultSettings, ...stored, agencyName: defaultSettings.agencyName, slogan: defaultSettings.slogan, primaryColor: defaultSettings.primaryColor, accentColor: defaultSettings.accentColor };
  });
  const [ownerSubmissions, setOwnerSubmissions] = useState<OwnerSubmission[]>(() => demoStorageEnabled ? readStored(LS.owners, []) : []);
  const [customers, setCustomers] = useState<Customer[]>(() => demoStorageEnabled ? readStored(LS.customers, []) : []);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const refreshPublicData = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    try {
      const [propertyResult, testimonialResult, settingResult] = await Promise.all([
        supabase.from('properties').select('*, property_images(*)').eq('publication_status', 'published').order('created_at', { ascending: false }),
        supabase.from('testimonials').select('*').eq('is_published', true).order('created_at', { ascending: false }),
        supabase.from('website_settings').select('*').eq('key', 'main').maybeSingle(),
      ]);
      if (!propertyResult.error) setProperties((propertyResult.data || []).map(propertyFromRow));
      if (!testimonialResult.error) setTestimonials((testimonialResult.data || []).map(rowToTestimonial));
      if (!settingResult.error && settingResult.data) setSettings(settingsFromRow(settingResult.data));
    } catch (error) {
      console.error('Chargement Supabase indisponible, les données locales restent actives.', error);
    } finally { setLoading(false); }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!supabase) return;
      const [propertyResult, inquiryResult, testimonialResult, settingResult, ownerResult, customerResult] = await Promise.all([
        supabase.from('properties').select('*, property_images(*)').order('created_at', { ascending: false }),
        supabase.from('inquiries').select('*, properties(title)').order('created_at', { ascending: false }),
        supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
        supabase.from('website_settings').select('*').eq('key', 'main').maybeSingle(),
        supabase.from('owner_submissions').select('*').order('created_at', { ascending: false }),
        supabase.from('customers').select('*').order('created_at', { ascending: false }),
      ]);
    if (propertyResult.error) throw propertyResult.error;
    setProperties((propertyResult.data || []).map(propertyFromRow));
    if (!inquiryResult.error) setInquiries((inquiryResult.data || []).map(rowToInquiry));
    if (!testimonialResult.error) setTestimonials((testimonialResult.data || []).map(rowToTestimonial));
    if (!settingResult.error && settingResult.data) setSettings(settingsFromRow(settingResult.data));
    if (!ownerResult.error) setOwnerSubmissions((ownerResult.data || []).map((row: any) => ({
      id: row.id, fullName: row.full_name, email: row.email || '', phone: row.phone || '', city: row.city || '', address: row.address || '',
      category: row.category || '', transactionType: row.transaction_type || 'sale', estimatedPrice: row.estimated_price ? Number(row.estimated_price) : undefined,
      surface: row.surface_m2 ? Number(row.surface_m2) : undefined, description: row.description || '', imagePaths: row.image_paths || [], status: row.status || 'new', createdAt: row.created_at,
    })));
    if (!customerResult.error) setCustomers((customerResult.data || []).map(rowToCustomer));
  }, []);

  const clearAdminData = useCallback(() => {
    setInquiries([]);
    setOwnerSubmissions([]);
    setCustomers([]);
    setProperties((current) => current.filter((property) => property.publicationStatus === 'published'));
    setTestimonials((current) => current.filter((testimonial) => testimonial.published));
  }, []);

  useEffect(() => {
    void refreshPublicData();
    const client = supabase;
    if (!client) return;
    const channel = client.channel('mon-reseau-public-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, () => { void refreshPublicData(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'property_images' }, () => { void refreshPublicData(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'testimonials' }, () => { void refreshPublicData(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'website_settings' }, () => { void refreshPublicData(); })
      .subscribe();
    return () => { void client.removeChannel(channel); };
  }, [refreshPublicData]);

  useEffect(() => {
    if (demoStorageEnabled) return;
    try { Object.values(LS).forEach((key) => localStorage.removeItem(key)); } catch { /* Storage may be unavailable in private browsing. */ }
  }, []);
  useEffect(() => { if (demoStorageEnabled) persist(LS.properties, properties); }, [properties]);
  useEffect(() => { if (demoStorageEnabled) persist(LS.inquiries, inquiries); }, [inquiries]);
  useEffect(() => { if (demoStorageEnabled) persist(LS.testimonials, testimonials); }, [testimonials]);
  useEffect(() => { if (demoStorageEnabled) persist(LS.settings, settings); }, [settings]);
  useEffect(() => { if (demoStorageEnabled) persist(LS.owners, ownerSubmissions); }, [ownerSubmissions]);
  useEffect(() => { if (demoStorageEnabled) persist(LS.customers, customers); }, [customers]);
  useEffect(() => {
    document.documentElement.style.setProperty('--navy', settings.primaryColor || defaultSettings.primaryColor);
    document.documentElement.style.setProperty('--orange', settings.accentColor || defaultSettings.accentColor);
  }, [settings.primaryColor, settings.accentColor]);

  const uploadWatermarkedFiles = async (propertyId: string, files: File[]) => {
    if (!supabase || !files.length) return [] as { url: string; path: string }[];
    const uploaded: { url: string; path: string }[] = [];
    try {
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Formats photo acceptés : JPG, PNG ou WEBP.');
        if (file.size > 12 * 1024 * 1024) throw new Error('Chaque photo doit faire moins de 12 Mo.');
        const blob = await watermarkImage(file);
        const path = `${propertyId}/${crypto.randomUUID()}-${index}.webp`;
        const { error } = await supabase.storage.from('property-photos').upload(path, blob, { contentType: 'image/webp', upsert: false, cacheControl: '31536000' });
        if (error) throw error;
        const { data } = supabase.storage.from('property-photos').getPublicUrl(path);
        uploaded.push({ url: data.publicUrl, path });
      }
      return uploaded;
    } catch (error) {
      if (uploaded.length) await supabase.storage.from('property-photos').remove(uploaded.map((image) => image.path));
      throw error;
    }
  };

  const processLocalFiles = async (files: File[]) => Promise.all(files.map(async (file) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Formats photo acceptés : JPG, PNG ou WEBP.');
    if (file.size > 12 * 1024 * 1024) throw new Error('Chaque photo doit faire moins de 12 Mo.');
    return blobToDataUrl(await watermarkImage(file));
  }));

  const saveProperty = useCallback(async (property: Property, files: File[] = []) => {
    if (supabase) {
      const row = propertyToRow(property);
      const isExisting = UUID_RE.test(property.id);
      const result = isExisting
        ? await supabase.from('properties').update(row).eq('id', property.id).select('id').single()
        : await supabase.from('properties').insert(row).select('id').single();
      if (result.error) throw result.error;
      const propertyId = result.data.id as string;
      if (isExisting) {
        const { data: existingImages, error: existingImageError } = await supabase.from('property_images').select('id,url,storage_path').eq('property_id', propertyId);
        if (existingImageError) throw existingImageError;
        const desired = new Set(property.images);
        const removed = (existingImages || []).filter((image) => !desired.has(image.url));
        if (removed.length) {
          const { error: removeRowsError } = await supabase.from('property_images').delete().in('id', removed.map((image) => image.id));
          if (removeRowsError) throw removeRowsError;
          const ownedPaths = removed.map((image) => image.storage_path).filter((path) => path && !path.startsWith('seed/'));
          if (ownedPaths.length) await supabase.storage.from('property-photos').remove(ownedPaths);
        }
        const { error: resetCoverError } = await supabase.from('property_images').update({ is_cover: false }).eq('property_id', propertyId);
        if (resetCoverError) throw resetCoverError;
        for (let index = 0; index < property.images.length; index++) {
          const { error: orderError } = await supabase.from('property_images').update({ sort_order: index, is_cover: index === 0 }).eq('property_id', propertyId).eq('url', property.images[index]);
          if (orderError) throw orderError;
        }
      }
      if (files.length) {
        const uploaded = await uploadWatermarkedFiles(propertyId, files);
        const imageRows = uploaded.map((image, index) => ({ property_id: propertyId, storage_path: image.path, url: image.url, is_cover: !property.images.length && index === 0, sort_order: property.images.length + index }));
        const { error: imageError } = await supabase.from('property_images').insert(imageRows);
        if (imageError) {
          await supabase.storage.from('property-photos').remove(uploaded.map((image) => image.path));
          throw imageError;
        }
      }
      await refreshAdminData();
      return;
    }
    const watermarked = files.length ? await processLocalFiles(files) : [];
    setProperties((current) => {
      const exists = current.some((item) => item.id === property.id);
      const images = [...property.images, ...watermarked];
      const updated = { ...property, images };
      const next = exists ? current.map((item) => item.id === property.id ? updated : item) : [{ ...updated, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...current];
      return next;
    });
  }, [refreshAdminData]);

  const deleteProperty = useCallback(async (id: string) => {
    if (supabase && UUID_RE.test(id)) {
      const { data: images } = await supabase.from('property_images').select('storage_path').eq('property_id', id);
      const storedPaths = (images || []).map((image) => image.storage_path).filter((path) => path && !path.startsWith('seed/'));
      if (storedPaths.length) await supabase.storage.from('property-photos').remove(storedPaths);
      const { error } = await supabase.from('properties').delete().eq('id', id);
      if (error) throw error;
      await refreshAdminData();
    } else setProperties((current) => current.filter((property) => property.id !== id));
  }, [refreshAdminData]);

  const addInquiry = useCallback(async (inquiry: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => {
    if (!supabase && !import.meta.env.DEV) throw new Error('BACKEND_NOT_CONFIGURED');
    if (supabase) {
      const { error } = await supabase.from('inquiries').insert({
        full_name: inquiry.fullName, email: inquiry.email, phone: inquiry.phone, subject: inquiry.subject,
        message: inquiry.message, property_id: inquiry.propertyId || null, inquiry_type: inquiry.type,
      });
      if (error) throw error;
      return;
    }
    const createdAt = new Date().toISOString();
    const existingCustomer = customers.find((customer) => customer.email.toLowerCase() === inquiry.email.toLowerCase());
    const customerId = existingCustomer?.id || `local-${crypto.randomUUID()}`;
    setInquiries((current) => [{ ...inquiry, id: crypto.randomUUID(), customerId, status: 'new', createdAt }, ...current]);
    setCustomers((current) => {
      if (existingCustomer) return current.map((customer) => customer.id === existingCustomer.id ? { ...customer, fullName: inquiry.fullName, phone: inquiry.phone, inquiryCount: customer.inquiryCount + 1 } : customer);
      return [{ id: customerId, fullName: inquiry.fullName, email: inquiry.email, phone: inquiry.phone, createdAt, inquiryCount: 1 }, ...current];
    });
  }, [customers]);

  const updateInquiry = useCallback(async (id: string, updates: Partial<Inquiry>) => {
    if (supabase && UUID_RE.test(id)) {
      const row: Record<string, unknown> = {};
      if (updates.status) row.status = updates.status;
      if (updates.fullName) row.full_name = updates.fullName;
      if (updates.email) row.email = updates.email;
      if (updates.phone) row.phone = updates.phone;
      if (updates.message) row.message = updates.message;
      const { error } = await supabase.from('inquiries').update(row).eq('id', id);
      if (error) throw error;
      setInquiries((current) => current.map((item) => item.id === id ? { ...item, ...updates } : item));
      return;
    }
    setInquiries((current) => current.map((item) => item.id === id ? { ...item, ...updates } : item));
  }, []);

  const deleteInquiry = useCallback(async (id: string) => {
    if (supabase && UUID_RE.test(id)) {
      const { error } = await supabase.from('inquiries').delete().eq('id', id);
      if (error) throw error;
    }
    setInquiries((current) => current.filter((item) => item.id !== id));
  }, []);

  const updateCustomer = useCallback(async (id: string, updates: Partial<Customer>) => {
    if (supabase && UUID_RE.test(id)) {
      const row: Record<string, unknown> = {};
      if (updates.fullName !== undefined) row.full_name = updates.fullName;
      if (updates.email !== undefined) row.email = updates.email;
      if (updates.phone !== undefined) row.phone = updates.phone;
      const { error } = await supabase.from('customers').update(row).eq('id', id);
      if (error) throw error;
    }
    setCustomers((current) => current.map((customer) => customer.id === id ? { ...customer, ...updates } : customer));
  }, []);

  const deleteCustomer = useCallback(async (id: string) => {
    if (supabase && UUID_RE.test(id)) {
      const { error } = await supabase.from('customers').delete().eq('id', id);
      if (error) throw error;
    }
    setCustomers((current) => current.filter((customer) => customer.id !== id));
  }, []);

  const addOwnerSubmission = useCallback(async (submission: Omit<OwnerSubmission, 'id' | 'createdAt' | 'status' | 'imagePaths'>, files: File[] = []) => {
    if (!supabase && !import.meta.env.DEV) throw new Error('BACKEND_NOT_CONFIGURED');
    let imagePaths: string[] = [];
    if (supabase) {
      const id = crypto.randomUUID();
      try {
        for (let index = 0; index < files.length; index++) {
          const file = files[index];
          if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Formats photo acceptés : JPG, PNG ou WEBP.');
          if (file.size > 10 * 1024 * 1024) throw new Error('Chaque photo doit faire moins de 10 Mo.');
          const path = `incoming/${id}/${crypto.randomUUID()}-${index}-${slugify(file.name)}`;
          const { error: uploadError } = await supabase.storage.from('owner-submissions').upload(path, file, { upsert: false });
          if (uploadError) throw uploadError;
          imagePaths.push(path);
        }
        const { error } = await supabase.from('owner_submissions').insert({
          id, full_name: submission.fullName, email: submission.email, phone: submission.phone, city: submission.city, address: submission.address,
          category: submission.category, transaction_type: submission.transactionType, estimated_price: submission.estimatedPrice || null,
          surface_m2: submission.surface || null, description: submission.description, image_paths: imagePaths,
        });
        if (error) throw error;
        return;
      } catch (error) {
        if (imagePaths.length) await supabase.storage.from('owner-submissions').remove(imagePaths);
        throw error;
      }
    }
    setOwnerSubmissions((current) => [{ ...submission, id: crypto.randomUUID(), imagePaths: files.map((file) => file.name), status: 'new', createdAt: new Date().toISOString() }, ...current]);
  }, []);

  const updateOwnerSubmission = useCallback(async (id: string, updates: Partial<OwnerSubmission>) => {
    if (supabase && UUID_RE.test(id) && updates.status) {
      const { error } = await supabase.from('owner_submissions').update({ status: updates.status }).eq('id', id);
      if (error) throw error;
    }
    setOwnerSubmissions((current) => current.map((item) => item.id === id ? { ...item, ...updates } : item));
  }, []);

  const saveTestimonial = useCallback(async (testimonial: Testimonial) => {
    if (supabase) {
      const row = { customer_name: testimonial.name, role: testimonial.role, review: testimonial.quote, rating: testimonial.rating, review_date: testimonial.date, avatar_url: testimonial.avatar, is_published: testimonial.published };
      const result = UUID_RE.test(testimonial.id)
        ? await supabase.from('testimonials').update(row).eq('id', testimonial.id)
        : await supabase.from('testimonials').insert(row);
      if (result.error) throw result.error;
      const { data, error } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setTestimonials((data || []).map(rowToTestimonial));
      return;
    }
    setTestimonials((current) => current.some((item) => item.id === testimonial.id)
      ? current.map((item) => item.id === testimonial.id ? testimonial : item)
      : [testimonial, ...current]);
  }, []);

  const deleteTestimonial = useCallback(async (id: string) => {
    if (supabase && UUID_RE.test(id)) {
      const { error } = await supabase.from('testimonials').delete().eq('id', id);
      if (error) throw error;
    }
    setTestimonials((current) => current.filter((item) => item.id !== id));
  }, []);

  const saveSettings = useCallback(async (nextSettings: WebsiteSettings) => {
    const brandedSettings = { ...nextSettings, agencyName: defaultSettings.agencyName, slogan: defaultSettings.slogan, primaryColor: defaultSettings.primaryColor, accentColor: defaultSettings.accentColor };
    if (supabase) {
      const { error } = await supabase.from('website_settings').upsert(settingsToRow(brandedSettings), { onConflict: 'key' });
      if (error) throw error;
    }
    setSettings(brandedSettings);
  }, []);

  const subscribeNewsletter = useCallback(async (email: string) => {
    if (!supabase && !import.meta.env.DEV) throw new Error('BACKEND_NOT_CONFIGURED');
    if (supabase) {
      const { error } = await supabase.from('newsletter_subscribers').insert({ email: email.toLowerCase().trim() });
      if (error && error.code !== '23505') throw error;
      return;
    }
    const current = readStored<string[]>('mr-newsletter-v1', []);
    persist('mr-newsletter-v1', Array.from(new Set([...current, email.toLowerCase().trim()])));
  }, []);

  const value = useMemo(() => ({
    properties, inquiries, testimonials, settings, ownerSubmissions, customers, loading, backendMode: isSupabaseConfigured ? 'supabase' as const : 'local' as const,
    refreshPublicData, refreshAdminData, clearAdminData, saveProperty, deleteProperty, addInquiry, updateInquiry, deleteInquiry, updateCustomer, deleteCustomer,
    addOwnerSubmission, updateOwnerSubmission, saveTestimonial, deleteTestimonial, saveSettings, subscribeNewsletter,
  }), [properties, inquiries, testimonials, settings, ownerSubmissions, customers, loading, refreshPublicData, refreshAdminData, clearAdminData, saveProperty, deleteProperty, addInquiry, updateInquiry, deleteInquiry, updateCustomer, deleteCustomer, addOwnerSubmission, updateOwnerSubmission, saveTestimonial, deleteTestimonial, saveSettings, subscribeNewsletter]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAppData() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useAppData must be used inside AppProvider');
  return context;
}
