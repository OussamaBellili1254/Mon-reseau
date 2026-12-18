import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, ChevronDown } from 'lucide-react';
import { useUi } from '../context/UiContext';
import { propertyCategories } from '../lib/analytics';
import type { TransactionType } from '../types';
import { categoryLabel } from '../lib/utils';

export function SearchBar({ className = '' }: { className?: string }) {
  const navigate = useNavigate();
  const { t, locale } = useUi();
  const [transactionType, setTransactionType] = useState<TransactionType>('sale');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set('transaction', transactionType);
    if (city) params.set('city', city);
    if (category) params.set('category', category);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    navigate(`/biens?${params.toString()}`);
  };
  return (
    <form className={`property-search ${className}`} onSubmit={submit}>
      <div className="property-search__select-tabs" role="group" aria-label={t('transaction')}>
        <button type="button" className={transactionType === 'sale' ? 'is-selected' : ''} onClick={() => setTransactionType('sale')}>{t('forSale')}</button>
        <button type="button" className={transactionType === 'rent' ? 'is-selected' : ''} onClick={() => setTransactionType('rent')}>{t('forRent')}</button>
      </div>
      <label className="search-field search-field--location"><span>{t('location')}</span><span className="search-field__input"><MapPin size={17} /><input value={city} onChange={(event) => setCity(event.target.value)} placeholder={t('searchCityPlaceholder')} list="search-cities" /><datalist id="search-cities"><option value="Tunis" /><option value="Sousse" /><option value="Hammamet" /><option value="Nabeul" /><option value="Monastir" /></datalist></span></label>
      <label className="search-field"><span>{t('category')}</span><span className="search-field__input"><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">{t('anyCategory')}</option>{propertyCategories.map((item) => <option key={item.id} value={item.id}>{categoryLabel(item.id, locale)}</option>)}</select><ChevronDown size={15} /></span></label>
      <label className="search-field search-field--price"><span>{t('min')}</span><span className="search-field__input"><input type="number" min="0" inputMode="numeric" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="—" /></span></label>
      <label className="search-field search-field--price"><span>{t('max')}</span><span className="search-field__input"><input type="number" min="0" inputMode="numeric" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="—" /></span></label>
      <button className="button button--orange property-search__submit" type="submit"><Search size={18} /><span>{t('search')}</span></button>
    </form>
  );
}
