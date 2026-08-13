import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

;(async () => {
  console.log('Seeding sample products into Supabase public.products...')

  const productsToUpsert = [
    {
      title: 'SFX',
      slug: 'sfx',
      category: 'SFX',
      price: 99,
      discount_price: 1,
      published: true,
      status: 'published',
      thumbnail_path: '/assets/images/og-icon-editz.png',
      zip_path: 'https://drive.google.com/drive/folders/1QLDMyklUg2SkyCE8cHtajQmjOapoDIH1?usp=drive_link',
      updated_at: new Date().toISOString(),
    },
    {
      title: 'Premium Text Pack',
      slug: 'premium-text-pack',
      category: 'Text Pack',
      price: 49,
      discount_price: 49,
      published: true,
      status: 'published',
      thumbnail_path: '/assets/images/og-icon-editz.png',
      zip_path: 'https://drive.google.com/drive/folders/1QLDMyklUg2SkyCE8cHtajQmjOapoDIH1?usp=drive_link',
      updated_at: new Date().toISOString(),
    },
    {
      title: 'Luts',
      slug: 'luts',
      category: 'Color Grading',
      price: 99,
      discount_price: 1,
      published: true,
      status: 'published',
      thumbnail_path: '/assets/images/og-icon-editz.png',
      zip_path: 'https://drive.google.com/drive/folders/1QLDMyklUg2SkyCE8cHtajQmjOapoDIH1?usp=drive_link',
      updated_at: new Date().toISOString(),
    },
  ]

  for (const item of productsToUpsert) {
    const { data: existing } = await supabaseAdmin
      .from('products')
      .select('id')
      .eq('slug', item.slug)
      .maybeSingle()

    if (existing) {
      console.log(`Product "${item.title}" already exists (ID: ${existing.id}). Preserving existing record.`)
    } else {
      const { data: inserted, error } = await supabaseAdmin
        .from('products')
        .insert([{ ...item, created_at: new Date().toISOString() }])
        .select()
        .single()

      if (error) {
        console.error(`Error inserting "${item.title}":`, error.message)
      } else {
        console.log(`✓ Successfully inserted "${item.title}" into public.products (ID: ${inserted.id})`)
      }
    }
  }

  console.log('✓ Product seeding check complete.')
})()
