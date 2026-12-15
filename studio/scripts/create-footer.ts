/**
 * One-off: create the "Footer" document, prefilled with the footer as it is on the website.
 * The tagline is copied from "Homepage (old)". Does nothing if a Footer document already exists.
 *
 *   npx sanity exec scripts/create-footer.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  const existing = await client.fetch(`*[_id in ["footer", "drafts.footer"]]._id`)
  if (existing.length) throw new Error(`Footer already exists (${existing.join(', ')}): stop, nothing changed`)

  const tagline = await client.fetch(`*[_id == "homepage"][0].footerTagline`)
  if (!Array.isArray(tagline) || !tagline.length) throw new Error('No footer tagline found in "homepage"')

  const doc = {
    _id: 'footer',
    _type: 'footer',
    tagline,
    contactHeading: 'Contact us',
    address: 'Egelantierlaan 17\n1851 Humbeek, Belgium',
    vat: 'BE0478.205.050',
    phone: '+32 473 56 50 98',
    email: 'info@okaloa.com',
    copyright: '© {year} Okaloa. All rights reserved.',
  }
  await client.create(doc)
  console.log('Created the Footer document:', JSON.stringify(doc, null, 2))
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
