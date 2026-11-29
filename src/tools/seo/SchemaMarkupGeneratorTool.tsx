import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

type SchemaType = 'Article' | 'Product' | 'LocalBusiness' | 'Organization';

export default function SchemaMarkupGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [schemaType, setSchemaType] = useState<SchemaType>('Article');
  const [copied, setCopied] = useState(false);

  // Shared / Article
  const [headline, setHeadline] = useState('How to Compress Images Without Losing Quality');
  const [description, setDescription] = useState('A practical engineering guide to optimizing WebP and JPEG payloads in the browser.');
  const [url, setUrl] = useState('https://example.com/blog/compress-images');
  const [imageUrl, setImageUrl] = useState('https://example.com/images/cover.jpg');
  const [authorName, setAuthorName] = useState('Alex Rivera');
  const [datePublished, setDatePublished] = useState('2026-03-15');

  // Organization / LocalBusiness
  const [orgName, setOrgName] = useState('ToolDeck Studio');
  const [phone, setPhone] = useState('+1-555-019-2834');
  const [street, setStreet] = useState('420 Market Street, Suite 500');
  const [city, setCity] = useState('San Francisco');
  const [region, setRegion] = useState('CA');
  const [postalCode, setPostalCode] = useState('94105');
  const [country, setCountry] = useState('US');
  const [openingHours, setOpeningHours] = useState('Mo-Fr 09:00-18:00');

  // Product
  const [productName, setProductName] = useState('Ergonomic Mechanical Keyboard');
  const [sku, setSku] = useState('KB-PRO-84');
  const [brandName, setBrandName] = useState('KeyCraft');
  const [price, setPrice] = useState('149.00');
  const [currency, setCurrency] = useState('USD');
  const [availability, setAvailability] = useState('https://schema.org/InStock');

  const jsonLdObject = useMemo(() => {
    if (schemaType === 'Article') {
      return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: headline.trim(),
        description: description.trim(),
        url: url.trim(),
        image: imageUrl.trim() ? [imageUrl.trim()] : undefined,
        datePublished: datePublished || undefined,
        author: authorName.trim() ? { '@type': 'Person', name: authorName.trim() } : undefined,
        publisher: orgName.trim() ? { '@type': 'Organization', name: orgName.trim() } : undefined,
      };
    }

    if (schemaType === 'Product') {
      return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: productName.trim(),
        description: description.trim(),
        sku: sku.trim() || undefined,
        image: imageUrl.trim() ? [imageUrl.trim()] : undefined,
        brand: brandName.trim() ? { '@type': 'Brand', name: brandName.trim() } : undefined,
        offers: {
          '@type': 'Offer',
          url: url.trim() || undefined,
          priceCurrency: currency.trim() || 'USD',
          price: price.trim() || '0.00',
          availability,
        },
      };
    }

    if (schemaType === 'LocalBusiness') {
      return {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: orgName.trim(),
        description: description.trim(),
        url: url.trim(),
        image: imageUrl.trim() || undefined,
        telephone: phone.trim() || undefined,
        openingHours: openingHours.trim() || undefined,
        address: {
          '@type': 'PostalAddress',
          streetAddress: street.trim(),
          addressLocality: city.trim(),
          addressRegion: region.trim(),
          postalCode: postalCode.trim(),
          addressCountry: country.trim(),
        },
      };
    }

    return {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: orgName.trim(),
      description: description.trim(),
      url: url.trim(),
      logo: imageUrl.trim() || undefined,
      telephone: phone.trim() || undefined,
    };
  }, [
    schemaType,
    headline,
    description,
    url,
    imageUrl,
    datePublished,
    authorName,
    orgName,
    productName,
    sku,
    brandName,
    currency,
    price,
    availability,
    phone,
    openingHours,
    street,
    city,
    region,
    postalCode,
    country,
  ]);

  const scriptOutput = useMemo(() => {
    const cleanJson = JSON.stringify(jsonLdObject, null, 2);
    return `<script type="application/ld+json">\n${cleanJson}\n</script>`;
  }, [jsonLdObject]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(scriptOutput);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Schema.org Type — {tool.name}</p>
          <div className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['Article', 'Product', 'LocalBusiness', 'Organization'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSchemaType(t)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  schemaType === t
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {schemaType === 'Article' && (
          <>
            <div className="sm:col-span-2">
              <label htmlFor="smg-head" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Article Headline</label>
              <input id="smg-head" type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
              <label htmlFor="smg-author" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Author Name</label>
              <input id="smg-author" type="text" value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
              <label htmlFor="smg-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Publish Date</label>
              <input id="smg-date" type="date" value={datePublished} onChange={(e) => setDatePublished(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
              <label htmlFor="smg-pub" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Publisher Name</label>
              <input id="smg-pub" type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
          </>
        )}

        {schemaType === 'Product' && (
          <>
            <div>
              <label htmlFor="smg-pname" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Product Name</label>
              <input id="smg-pname" type="text" value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
              <label htmlFor="smg-brand" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Brand</label>
              <input id="smg-brand" type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
              <label htmlFor="smg-sku" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">SKU</label>
              <input id="smg-sku" type="text" value={sku} onChange={(e) => setSku(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="smg-price" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Price</label>
                <input id="smg-price" type="text" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="smg-curr" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Currency</label>
                <input id="smg-curr" type="text" value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
              </div>
            </div>
            <div>
              <label htmlFor="smg-avail" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Availability</label>
              <select id="smg-avail" value={availability} onChange={(e) => setAvailability(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none">
                <option value="https://schema.org/InStock">InStock</option>
                <option value="https://schema.org/OutOfStock">OutOfStock</option>
                <option value="https://schema.org/PreOrder">PreOrder</option>
              </select>
            </div>
          </>
        )}

        {(schemaType === 'LocalBusiness' || schemaType === 'Organization') && (
          <>
            <div>
              <label htmlFor="smg-oname" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{schemaType === 'LocalBusiness' ? 'Business Name' : 'Organization Name'}</label>
              <input id="smg-oname" type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
              <label htmlFor="smg-phone" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Telephone</label>
              <input id="smg-phone" type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
          </>
        )}

        {schemaType === 'LocalBusiness' && (
          <>
            <div>
              <label htmlFor="smg-street" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Street Address</label>
              <input id="smg-street" type="text" value={street} onChange={(e) => setStreet(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
              <label htmlFor="smg-hours" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Opening Hours</label>
              <input id="smg-hours" type="text" value={openingHours} onChange={(e) => setOpeningHours(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="smg-city" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">City</label>
                <input id="smg-city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="smg-region" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">State / Region</label>
                <input id="smg-region" type="text" value={region} onChange={(e) => setRegion(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="smg-zip" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Postal Code</label>
                <input id="smg-zip" type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="smg-country" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Country Code</label>
                <input id="smg-country" type="text" value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
              </div>
            </div>
          </>
        )}

        <div>
          <label htmlFor="smg-url" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Canonical Page URL</label>
          <input id="smg-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="smg-img" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{schemaType === 'Organization' ? 'Logo URL' : 'Image URL'}</label>
          <input id="smg-img" type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="smg-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Description</label>
          <textarea id="smg-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">JSON-LD Script Output (&lt;head&gt; embed)</p>
        <pre className="font-mono text-xs text-slate-900 dark:text-slate-100 overflow-x-auto max-h-72">{scriptOutput}</pre>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied JSON-LD' : 'Copy JSON-LD Script'}
        </button>
        <button
          type="button"
          onClick={() => downloadBlob(new Blob([JSON.stringify(jsonLdObject, null, 2)], { type: 'application/ld+json;charset=utf-8' }), `${schemaType.toLowerCase()}-schema.jsonld`)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .JSONLD
        </button>
        <button
          type="button"
          onClick={() => {
            setHeadline('');
            setDescription('');
            setUrl('');
            setImageUrl('');
            setOrgName('');
            setProductName('');
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
