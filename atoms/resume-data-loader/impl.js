// +++===+++ 2025-08-26 16:00 UTC — Hasan Alizada — Resume data loader atom implementation

// +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — This atom is the ONLY place that knows where resume data comes from.
// All consumers (page, header, SEO, PDF) must get resume data through it. To switch the source, change only `sourceUrl`.

class ResumeDataLoader {
    /**
     * @param {string} sourceUrl - Location of resume data (single source of truth)
     */
    constructor(sourceUrl = 'data/resume.json') {
        this.sourceUrl = sourceUrl;
        this.dataCache = null;
        this.isLoading = false;
        console.debug('[ResumeDataLoader] created, sourceUrl =', this.sourceUrl);
    }

    /**
     * Loads complete resume data from JSON file
     * @returns {Promise<{success: boolean, data: object, error: string|null}>}
     */
    // +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — Returns RENDERABLE data (to_render:false items removed); raw stays in dataCache
    // +++===+++ 2026-11-05 Asia/Baku — Hasan Alizada — profileId selects a CV variant (cv_profiles in resume.json); default = 'default'
    /**
     * @param {string} [profileId='default'] - CV profile id (key of cv_profiles)
     */
    async loadResumeData(profileId = ResumeDataLoader.DEFAULT_PROFILE) {
        if (this.dataCache) {
            const renderable = this.filterRenderable(this.applyProfile(this.dataCache, profileId));
            console.debug('[ResumeDataLoader] returning renderable data from cache');
            return {
                success: true,
                data: renderable,
                error: null
            };
        }

        if (this.isLoading) {
            return new Promise(resolve => {
                const checkLoaded = () => {
                    if (!this.isLoading) {
                        resolve(this.loadResumeData(profileId));
                    } else {
                        setTimeout(checkLoaded, 100);
                    }
                };
                checkLoaded();
            });
        }

        this.isLoading = true;

        try {
            // +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — Fetch from configurable sourceUrl, always fresh data
            // +++===+++ 2026-12-03 Asia/Baku — Hasan Alizada — no-cache instead of no-store: the browser keeps its copy and only asks
            // the server whether it changed (304, no body), so a repeat visit does not download the file again; data stays fresh after a deploy
            console.debug('[ResumeDataLoader] fetching', this.sourceUrl);
            const response = await fetch(this.sourceUrl, {cache: 'no-cache'});
            console.debug('[ResumeDataLoader] response status =', response.status);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: Failed to fetch resume data`);
            }

            const data = await response.json();
            console.debug('[ResumeDataLoader] parsed top-level keys =', Object.keys(data || {}));

            const validation = this.validateResumeStructure(data);
            console.debug('[ResumeDataLoader] validation =', validation);
            if (!validation.valid) {
                throw new Error(`Resume data validation failed: ${validation.errors.join(', ')}`);
            }

            this.dataCache = data;
            this.isLoading = false;
            console.debug('[ResumeDataLoader] data cached');

            return {
                success: true,
                data: this.filterRenderable(this.applyProfile(this.dataCache, profileId)),
                error: null
            };

        } catch (error) {
            this.isLoading = false;
            console.error('[ResumeDataLoader] load failed:', error.message);

            return {
                success: false,
                data: {},
                error: error.message
            };
        }
    }

    /**
     * Validates resume data structure integrity
     * @param {object} data - Resume data to validate
     * @returns {{valid: boolean, errors: string[]}}
     */
    validateResumeStructure(data) {
        const errors = [];

        // Check required top-level properties
        const requiredProps = ['personal_info', 'skills', 'work_experience', 'education', 'certificates', 'languages'];
        for (const prop of requiredProps) {
            if (!data[prop]) {
                errors.push(`Missing required property: ${prop}`);
            }
        }

        // Validate personal_info structure
        if (data.personal_info) {
            // +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — headline is required (used by header, SEO, structured data)
            const personalRequiredProps = ['name', 'title', 'headline', 'summary', 'contact', 'social_links'];
            for (const prop of personalRequiredProps) {
                if (!data.personal_info[prop]) {
                    errors.push(`Missing required personal_info property: ${prop}`);
                }
            }

            // Validate contact info
            if (data.personal_info.contact) {
                // +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — phone no longer required (removed from data on purpose)
                const contactRequiredProps = ['email', 'location', 'website'];
                for (const prop of contactRequiredProps) {
                    if (!data.personal_info.contact[prop]) {
                        errors.push(`Missing required contact property: ${prop}`);
                    }
                }
            }
        }

        // Validate work_experience array
        if (data.work_experience && Array.isArray(data.work_experience)) {
            data.work_experience.forEach((exp, index) => {
                const expRequiredProps = ['position', 'company', 'location', 'period', 'achievements'];
                for (const prop of expRequiredProps) {
                    if (!exp[prop]) {
                        errors.push(`Missing required work_experience[${index}] property: ${prop}`);
                    }
                }

                if (exp.achievements && !Array.isArray(exp.achievements)) {
                    errors.push(`work_experience[${index}].achievements must be an array`);
                }
            });
        } else if (data.work_experience) {
            errors.push('work_experience must be an array');
        }

        // Validate education array
        if (data.education && Array.isArray(data.education)) {
            data.education.forEach((edu, index) => {
                const eduRequiredProps = ['degree', 'institution', 'location', 'period'];
                for (const prop of eduRequiredProps) {
                    if (!edu[prop]) {
                        errors.push(`Missing required education[${index}] property: ${prop}`);
                    }
                }
            });
        }

        // +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — to_render, when present, must be boolean (anywhere in the tree)
        const checkToRender = (node, path) => {
            if (Array.isArray(node)) {
                node.forEach((item, i) => checkToRender(item, `${path}[${i}]`));
            } else if (node && typeof node === 'object') {
                if ('to_render' in node && typeof node.to_render !== 'boolean') {
                    errors.push(`${path}.to_render must be boolean`);
                }
                Object.keys(node).forEach(k => checkToRender(node[k], path ? `${path}.${k}` : k));
            }
        };
        checkToRender(data, '');

        // +++===+++ 2026-11-05 Asia/Baku — Hasan Alizada — CV profiles: every "profiles" tag must name an existing cv_profiles key
        const profileIds = Object.keys(data.cv_profiles || {});
        if (data.cv_profiles && !profileIds.includes(ResumeDataLoader.DEFAULT_PROFILE)) {
            errors.push(`cv_profiles must contain "${ResumeDataLoader.DEFAULT_PROFILE}"`);
        }
        const checkProfiles = (node, path) => {
            if (Array.isArray(node)) {
                node.forEach((item, i) => checkProfiles(item, `${path}[${i}]`));
            } else if (node && typeof node === 'object') {
                if (Array.isArray(node.profiles)) {
                    node.profiles.filter(p => !profileIds.includes(p))
                        .forEach(p => errors.push(`${path}.profiles: unknown profile "${p}"`));
                }
                Object.keys(node).forEach(k => k !== 'cv_profiles' && checkProfiles(node[k], path ? `${path}.${k}` : k));
            }
        };
        checkProfiles(data, '');

        const isValid = errors.length === 0;

        return {
            valid: isValid,
            errors: errors
        };
    }

    /**
     * +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — Visibility filter (single place for to_render logic)
     * +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — Same rules now apply to object FIELDS, not only array items
     * Rules (applied recursively, input is not mutated):
     *  - any object with to_render === false → removed (from an array, or the field is removed from its parent object)
     *  - value of shape {text, to_render} → replaced by its text string (array item or object field)
     *  - missing to_render → treated as true (backward compatible)
     *  - to_render key is stripped from output objects
     * Principle: nothing is ever deleted from the source; hiding is done only here.
     * @param {*} node - raw resume data (or any subtree)
     * @param {string} path - current path, for logging
     * @returns {*} renderable copy
     */
    filterRenderable(node, path = '') {
        const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
        const isHidden = (v) => isPlainObject(v) && v.to_render === false;
        const isTextValue = (v) => isPlainObject(v)
            && typeof v.text === 'string'
            && Object.keys(v).every(k => k === 'text' || k === 'to_render');

        if (Array.isArray(node)) {
            const result = node
                .filter((item, i) => {
                    if (isHidden(item)) {
                        console.debug(`[ResumeDataLoader] filterRenderable: hidden ${path}[${i}]`);
                        return false;
                    }
                    return true;
                })
                .map((item, i) => isTextValue(item) ? item.text : this.filterRenderable(item, `${path}[${i}]`));
            return result;
        }
        if (isPlainObject(node)) {
            const out = {};
            Object.keys(node).forEach(k => {
                if (k === 'to_render') {
                    return;
                }
                const value = node[k];
                const childPath = path ? `${path}.${k}` : k;
                if (isHidden(value)) {
                    console.debug(`[ResumeDataLoader] filterRenderable: hidden field ${childPath}`);
                    return;
                }
                out[k] = isTextValue(value) ? value.text : this.filterRenderable(value, childPath);
            });
            return out;
        }
        return node;
    }

    /**
     * +++===+++ 2026-11-05 Asia/Baku — Hasan Alizada — CV profile (variant per target role), applied BEFORE filterRenderable.
     * Rules (input is not mutated):
     *  - array item with "profiles": [ids] → kept only if the list contains profileId; the "profiles" key is stripped
     *  - items without "profiles" → kept in every profile
     *  - cv_profiles[profileId].personal_info → shallow override of personal_info (headline, positioning, summary, ...)
     *  - cv_profiles[profileId].technical_groups → order and subset of skills.technical groups
     *  - output gets cv_profile = {id, label, ...}; cv_profiles is removed
     * @param {object} data - raw resume data
     * @param {string} [profileId='default']
     * @returns {object}
     */
    applyProfile(data, profileId = ResumeDataLoader.DEFAULT_PROFILE) {
        const profiles = (data && data.cv_profiles) || {};
        if (!(profileId in profiles)) {
            console.debug('[ResumeDataLoader] applyProfile: unknown profile', profileId, '→', ResumeDataLoader.DEFAULT_PROFILE);
            profileId = ResumeDataLoader.DEFAULT_PROFILE;
        }
        const profile = profiles[profileId] || {};
        const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
        const walk = (node) => {
            if (Array.isArray(node)) {
                return node
                    .filter(item => !(isPlainObject(item) && Array.isArray(item.profiles)) || item.profiles.includes(profileId))
                    .map(walk);
            }
            if (isPlainObject(node)) {
                const out = {};
                Object.keys(node).forEach(k => {
                    if (k === 'profiles' && Array.isArray(node[k])) return;
                    if (k === 'cv_profiles') return;
                    out[k] = walk(node[k]);
                });
                return out;
            }
            return node;
        };
        const out = walk(data || {});

        if (isPlainObject(profile.personal_info)) {
            out.personal_info = {...(out.personal_info || {}), ...walk(profile.personal_info)};
        }
        const tech = out.skills && out.skills.technical;
        if (Array.isArray(profile.technical_groups) && isPlainObject(tech)) {
            const ordered = {};
            profile.technical_groups.forEach(k => {
                if (k in tech) ordered[k] = tech[k];
            });
            if ('to_render' in tech) ordered.to_render = tech.to_render;
            out.skills = {...out.skills, technical: ordered};
        }
        const meta = {...profile};
        delete meta.personal_info;
        delete meta.technical_groups;
        out.cv_profile = {id: profileId, ...meta};
        console.debug('[ResumeDataLoader] applyProfile', profileId);
        return out;
    }

    /**
     * Returns personal information section
     * @returns {Promise<{success: boolean, data: object, error: string|null}>}
     */
    async getPersonalInfo() {
        const result = await this.loadResumeData();
        if (!result.success) {
            return result;
        }

        return {
            success: true,
            data: result.data.personal_info || {},
            error: null
        };
    }

    /**
     * Returns work experience array
     * @returns {Promise<{success: boolean, data: array, error: string|null}>}
     */
    async getExperience() {
        const result = await this.loadResumeData();
        if (!result.success) {
            return {
                success: false,
                data: [],
                error: result.error
            };
        }

        return {
            success: true,
            data: result.data.work_experience || [],
            error: null
        };
    }

    /**
     * Returns skills section
     * @returns {Promise<{success: boolean, data: object, error: string|null}>}
     */
    async getSkills() {
        const result = await this.loadResumeData();
        if (!result.success) {
            return result;
        }

        return {
            success: true,
            data: result.data.skills || {},
            error: null
        };
    }

    /**
     * Returns education section
     * @returns {Promise<{success: boolean, data: array, error: string|null}>}
     */
    async getEducation() {
        const result = await this.loadResumeData();
        if (!result.success) {
            return {
                success: false,
                data: [],
                error: result.error
            };
        }

        return {
            success: true,
            data: result.data.education || [],
            error: null
        };
    }

    /**
     * Returns certificates section
     * @returns {Promise<{success: boolean, data: array, error: string|null}>}
     */
    async getCertificates() {
        const result = await this.loadResumeData();
        if (!result.success) {
            return {
                success: false,
                data: [],
                error: result.error
            };
        }

        return {
            success: true,
            data: result.data.certificates || [],
            error: null
        };
    }

    /**
     * Returns languages section
     * @returns {Promise<{success: boolean, data: array, error: string|null}>}
     */
    async getLanguages() {
        const result = await this.loadResumeData();
        if (!result.success) {
            return {
                success: false,
                data: [],
                error: result.error
            };
        }

        return {
            success: true,
            data: result.data.languages || [],
            error: null
        };
    }

    /**
     * Clears cached data (useful for testing or forced refresh)
     */
    clearCache() {
        this.dataCache = null;
    }
}

ResumeDataLoader.DEFAULT_PROFILE = 'default';

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ResumeDataLoader;
} else {
    window.ResumeDataLoader = ResumeDataLoader;
}