/*
 * This file is part of FishFrets and is derived from Fretboarder
 * (https://github.com/cheap-glitch/fretboarder).
 *
 * Original work Copyright (c) 2019-2021, cheap glitch
 * Modifications Copyright (c) 2022-2026, Bradley Fish and Phil Yastrow
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */
// Brand (Phil, 2026-12-12): BRAND=vanilla|fishfrets|smilinfrets, default fishfrets.
const { BRAND_IDS, DEFAULT_BRAND, mergeBrand } = require('./src/brands/merge');
const brandId = BRAND_IDS.includes(process.env.BRAND) ? process.env.BRAND : DEFAULT_BRAND;
const vanillaBrand = require('./src/brands/vanilla.json');
const brand = brandId === 'vanilla' ? vanillaBrand : mergeBrand(vanillaBrand, require(`./src/brands/${brandId}.json`));
process.env.VUE_APP_BRAND       = brandId;
process.env.VUE_APP_TITLE       = brand.name;
process.env.VUE_APP_AUTHOR      = brand.author;
process.env.VUE_APP_FAVICON     = brand.favicon;
process.env.VUE_APP_BASE_URL    = '/';
process.env.VUE_APP_VERSION     = require('./package.json').version;
process.env.VUE_APP_DESCRIPTION = require('./package.json').description;

module.exports = {

	productionSourceMap: false,

	devServer: {
		https: false,
		host: 'localhost',
		port: '8080',
	},

	css: {
		// Enable source maps in dev mode only
		sourceMap: process.env.NODE_ENV === 'development',

		// Import the mixins in every component
		loaderOptions: {
			scss: {
				additionalData: `
					@use "@/styles/mixins" as *;
					@use "@/styles/layout"; 

					@use "sass-mq/_mq" as * with (
						$mq-breakpoints: (
							desktop: layout.$mq-breakpoint-desktop,
							wide:    layout.$mq-breakpoint-wide,
						)
					);
				`
			}
		}
	},

	chainWebpack: config => {

		// Minify the CSS in `public/index.html`
		config.plugin('html').tap(args => {
			args[0].minify = {
				collapseWhitespace:            true,
				removeComments:                true,
				removeRedundantAttributes:     true,
				removeScriptTypeAttributes:    true,
				removeStyleLinkTypeAttributes: true,
				useShortDoctype:               true,
				minifyCSS:                     true,
			};

			return args;
		});

		// Enable tests coverage
		if (process.env.NODE_ENV === 'test') {
			config.module.rule('js')
				.test(/\.js$/)
				.use('istanbul-instrumenter-loader')
				.loader('istanbul-instrumenter-loader')
				.options({ esModules: true });
		}
	},

	pluginOptions: {

		// Stylelint
		lintStyleOnBuild: true,

		// Font Awesome icons
		fontawesome: {
			component: 'fa-icon',
			imports: !isModuleAvailable('@fortawesome/free-regular-svg-icons') ? {} : {
				// General UI
				'arrow-left':               'free-regular',
				'chevron-down':             'free-regular',
				'chevron-up':               'free-regular',
				'ellipsis-h':               'free-regular',

				// Instruments
				'banjo':                    'free-regular',
				'guitar':                   'free-regular',
				'guitar-electric':          'free-regular',
				'mandolin':                 'free-regular',

				// Tools & settings
				'arrow-circle-up':          'free-regular',
				'arrows-v':                 'free-regular',
				'cog':                      'free-regular',
				'desktop':                  'free-regular',
				'desktop-alt':              'free-regular',
				'file-download':            'free-regular',
				'file-image':               'free-regular',
				'hand-paper':               'free-regular',
				'image-polaroid':           'free-regular',
				'info-circle':              'free-regular',
				'list-music':               'free-regular',
				'list-ol':                  'free-regular',
				'moon':                     'free-regular',
				'music':                    'free-regular',
				'sun':                      'free-regular',

				// Scales
				'plus':                     'free-regular',
				'trash-alt':                'free-regular',
				'eye':                      'free-regular',
				'eye-slash':                'free-regular',
				'bullseye':                 'free-regular',
				'intersection':             'free-solid',
				'copy':                     'free-regular',
				'times-circle':             'free-regular',

				// Footer
				'twitter':                  'free-brands',
				'github':                   'free-brands',
				'paper-plane':              'free-regular',
				'heart':                    'free-regular',
				'external-link-square-alt': 'free-regular',
			}
		},

		// Sitemap
		sitemap: {
			trailingSlash:  false,
			productionOnly: true,
			baseURL: 'https://fishfrets3-phil.vercel.app',
			urls: [{
				loc:        '/',
				priority:   1.0,
				changefreq: 'always',
			}]
		},
	},
}

function isModuleAvailable(name) {
	try { require.resolve(name) } catch(_err) { return false; }
	return true;
}
