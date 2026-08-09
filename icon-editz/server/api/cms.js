import { z } from 'zod';
import { supabaseAdmin } from '../lib/supabaseAdmin.js';
import { authorizeAdmin } from '../lib/auth.js';
import { withApi } from '../lib/handler.js'
import { canonicalSection, databasePageName, databaseSectionName } from '../../shared/cmsIdentifiers.js'

const HIRE_PAGE = 'Hire From Us'
const normalizeCmsContent = (value) => {
    if (typeof value === 'string') {
        try {
            return JSON.parse(value)
        } catch {
            return value
        }
    }
    return value ?? {}
}
const hireSection = (section, content, published) => ({ page: HIRE_PAGE, section_key: section, content, status: published ? 'published' : 'draft' })

const cmsRowSelect = 'id,page,section,content_key,content_type,content,is_visible,updated_at,status,sort_order'
const pageContentPayload = z.object({
    action: z.literal('upsert-page-content'), page: z.string().min(1), section: z.string().min(1), content: z.record(z.any()),
    status: z.enum(['draft', 'published']).default('published'), isVisible: z.boolean().default(true), sortOrder: z.coerce.number().int().min(0).default(0),
    contentType: z.enum(['text', 'textarea', 'rich_text', 'image', 'video', 'url', 'number', 'boolean', 'json']).default('json'),
})

const findPageSection = async (page, section) => {
    const dbPage = databasePageName(page)
    const { data, error } = await supabaseAdmin.from('page_content').select(cmsRowSelect).eq('page', dbPage).is('deleted_at', null)
    if (error) throw error
    return { dbPage, row: (data || []).find((item) => canonicalSection(item.content_key || item.section) === canonicalSection(section)) }
}

export default withApi(['GET', 'PUT', 'PATCH', 'DELETE', 'POST'], async (req, res) => {
    const section = req.query.section || req.query.page || req.body?.section;
    if (req.method === 'POST' && !req.body?.action) {
        // SECURITY: Add rate limiting here to prevent abuse (see section 8)
        const schema = z.object({
            name: z.string().min(1, { message: 'Name is required' }),
            email: z.string().email({ message: 'Please provide a valid email address' }),
            subject: z.string().min(1, { message: 'Subject is required' }),
            message: z.string().min(1, { message: 'Message is required' }),
        });

        const parseResult = schema.safeParse(req.body);

        if (!parseResult.success) {
            return res.status(400).json({
                message: parseResult.error.errors[0].message,
                success: false,
            });
        }
        
        const { name, email, subject, message } = parseResult.data;

        // In a real app, you'd save this to the DB or send an email.
        // For now, just returning success as per original contact.js
        return res.status(200).json({
            message: 'Thanks for reaching out. We will get back to you soon.',
            success: true,
        });
    }

    if (req.method === 'GET') {
        if (req.query.page) {
            const dbPage = databasePageName(req.query.page)
            const includeDrafts = req.query.admin === 'true'
            if (includeDrafts) await authorizeAdmin(req)
            let query = supabaseAdmin
                .from('page_content')
                .select(cmsRowSelect)
                .eq('page', dbPage)
                .is('deleted_at', null)
                .order('sort_order')
            // Hidden sections are still returned with `is_visible=false` so the
            // client can suppress its fallback section instead of resurrecting it.
            if (!includeDrafts) query = query.eq('status', 'published')
            const { data, error } = await query
            if (error) throw error;
            const response = { success: true, data: (data ?? []).map((row) => ({ ...row, content: normalizeCmsContent(row.content) })) };
            return res.json(response);
        }
        if (section === 'homepage') {
            const { data, error } = await supabaseAdmin.from('page_content').select('id,section,content_key,content_type,content,is_visible,updated_at,status,sort_order').eq('page', 'Homepage').eq('status', 'published').is('deleted_at', null).order('sort_order');
            if (error) throw error;
            const response = { success: true, data: (data ?? []).map((row) => ({ ...row, content: normalizeCmsContent(row.content) })) };
            return res.json(response);
        }
        if (section === 'settings') {
            const { data, error } = await supabaseAdmin.from('settings').select('key,value').eq('key', 'analytics').is('deleted_at', null);
            if (error) throw error;
            
            const settings = data.reduce((acc, { key, value }) => {
              acc[key] = value;
              return acc;
            }, {});
          
            const response = { success: true, data: settings };
            return res.json(response);
        }
        if (section === 'footer' || section === 'cta') {
            const table = section === 'footer' ? 'footer_content' : 'cta_content';
            const { data, error } = await supabaseAdmin.from(table).select('content').eq('id', true).eq('status', 'published').is('deleted_at', null).maybeSingle();
            if (error) throw error;
            const response = { success: true, data: normalizeCmsContent(data?.content) };
            return res.json(response);
        }
        if (section === 'legal') {
            const slug = req.query.slug;
            if (!slug) return res.status(400).json({ success: false, error: 'Legal page slug is required' });
            const { data, error } = await supabaseAdmin.from('legal_pages').select('title,content,seo_title,seo_description,updated_at,slug').eq('slug', slug).eq('published', true).eq('status', 'published').is('deleted_at', null).maybeSingle();
            if (error) throw error;
            const response = { success: true, data: data ?? {} };
            return res.json(response);
        }
        if (req.query.collection) {
            const collection = req.query.collection;
            const validCollections = ['projects', 'tools', 'skills'];
            if (!validCollections.includes(collection)) {
                return res.status(400).json({ success: false, error: 'Invalid collection specified' });
            }

            const { data, error } = await supabaseAdmin.from(collection).select('*');
            if (error) throw error;

            return res.json({ success: true, data: data ?? [] });
        }

        if (section !== 'hire-us') return res.status(400).json({ success: false, error: 'Valid CMS section or page is required' });
        const content = await supabaseAdmin.from('website_sections').select('section_key,content,status').eq('page', HIRE_PAGE).is('deleted_at', null).order('sort_order')
        const error = content.error;
        if (error) throw error;
        const response = {
            success: true,
            data: {
                sections: (content.data ?? []).filter((row) => !['features', 'services', 'gallery', 'faq'].includes(row.section_key)).map((row) => ({ section: row.section_key, content: normalizeCmsContent(row.content) })),
                features: normalizeCmsContent(content.data?.find((row) => row.section_key === 'features')?.content)?.items ?? [],
                services: normalizeCmsContent(content.data?.find((row) => row.section_key === 'services')?.content)?.items ?? [],
                gallery: normalizeCmsContent(content.data?.find((row) => row.section_key === 'gallery')?.content)?.items ?? [],
                faq: normalizeCmsContent(content.data?.find((row) => row.section_key === 'faq')?.content)?.items ?? []
            },
        };
        return res.json(response);
    }

    // All mutations below are authenticated server-side and never trust a
    // browser supplied role. The service-role client is only used after this.
    await authorizeAdmin(req);

    if (['PUT', 'POST'].includes(req.method) && req.body?.action === 'upsert-page-content') {
        const body = pageContentPayload.parse(req.body)
        const { dbPage, row } = await findPageSection(body.page, body.section)
        const record = {
            page: dbPage,
            section: row?.section || databaseSectionName(body.section),
            content_key: canonicalSection(body.section),
            content_type: body.contentType,
            content: { ...body.content, visible: body.isVisible },
            status: body.status,
            is_visible: body.isVisible,
            sort_order: body.sortOrder,
            updated_at: new Date().toISOString(),
        }
        const { data, error } = await supabaseAdmin.from('page_content').upsert(record, { onConflict: 'page,section' }).select(cmsRowSelect).single()
        if (error) throw error
        return res.json({ success: true, data: { ...data, content: normalizeCmsContent(data.content) } })
    }

    if (req.method === 'PATCH' && ['set-section-visibility', 'set-section-order'].includes(req.body?.action)) {
        const page = z.string().min(1).parse(req.body.page)
        const target = z.string().min(1).parse(req.body.section)
        const { dbPage, row } = await findPageSection(page, target)
        if (!row) return res.status(404).json({ success: false, message: 'CMS section not found' })
        const update = req.body.action === 'set-section-visibility'
            ? { is_visible: z.boolean().parse(req.body.isVisible), updated_at: new Date().toISOString() }
            : { sort_order: z.coerce.number().int().min(0).parse(req.body.sortOrder), updated_at: new Date().toISOString() }
        const { data, error } = await supabaseAdmin.from('page_content').update(update).eq('page', dbPage).eq('section', row.section).select(cmsRowSelect).single()
        if (error) throw error
        return res.json({ success: true, data: { ...data, content: normalizeCmsContent(data.content) } })
    }

    if (req.method === 'DELETE' && req.body?.action === 'delete-page-content') {
        const { dbPage, row } = await findPageSection(req.body.page, req.body.section)
        if (!row) return res.status(204).end()
        const { error } = await supabaseAdmin.from('page_content').delete().eq('page', dbPage).eq('section', row.section)
        if (error) throw error
        return res.status(204).end()
    }

    if (req.method === 'PUT' || req.method === 'POST') {
        const { collection, item } = req.body;
        if (collection && item) {
            const validCollections = ['projects', 'tools', 'skills'];
            if (!validCollections.includes(collection)) {
                return res.status(400).json({ success: false, error: 'Invalid collection specified' });
            }
            const { data, error } = await supabaseAdmin.from(collection).upsert(item).select().single();
            if (error) throw error;
            return res.json({ success: true, data });
        }
    }

    if (req.method === 'DELETE') {
        const { collection, id } = req.body;
        if (collection && id) {
            const validCollections = ['projects', 'tools', 'skills'];
            if (!validCollections.includes(collection)) {
                return res.status(400).json({ success: false, error: 'Invalid collection specified' });
            }
            const { error } = await supabaseAdmin.from(collection).delete().eq('id', id);
            if (error) throw error;
            return res.json({ success: true });
        }
    }

    if (req.method === 'PUT') {
        if (section === 'homepage') {
            const body = z.object({ content: z.record(z.any()), contentSection: z.string() }).parse(req.body);
            const { data, error } = await supabaseAdmin.from('page_content').upsert({ page: 'Homepage', section: body.contentSection, content: body.content, status: 'published' }, { onConflict: 'page,section' }).select().single();
            if (error) throw error;
            return res.json({ data });
        }
        if (section === 'settings') {
            const { settings } = req.body;
  
            const updates = Object.entries(settings).map(([key, value]) =>
              supabaseAdmin.from('settings').update({ value }).eq('key', key)
            );
          
            const results = await Promise.all(updates);
            const error = results.find(r => r.error);
        
            if (error) throw error;
          
            return res.json({ success: true });
        }
        
        // hire-us section
        const body = z.object({
            sections: z.array(z.object({ section: z.string(), content: z.record(z.any()) })),
            features: z.array(z.any()),
            services: z.array(z.any()),
            gallery: z.array(z.any()),
            faq: z.array(z.any()),
            published: z.boolean().optional()
        }).parse(req.body);
        
        const rows = [...body.sections.map((row) => hireSection(row.section, row.content, body.published)), ...['features', 'services', 'gallery', 'faq'].map((key) => hireSection(key, { items: body[key] }, body.published))]
        const { error: errorResult } = await supabaseAdmin.from('website_sections').upsert(rows, { onConflict: 'page,section_key' })
        if (errorResult) throw errorResult;
        
        return res.json({ ok: true });
    }

    // If we reach here, method is not handled for the given section
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
});
