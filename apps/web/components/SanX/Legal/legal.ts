/**
 * SanX: SanX Academy Terms of Service and Privacy Policy, plain language; approved by the team 2026-12-07.
 * They describe how this academy actually works; the team (or a lawyer) must approve them, then set
 * DRAFT to false. Change the text here; the pages render it as written.
 */

export const DRAFT = false
export const UPDATED = '7 December 2026'
export const CONTACT_URL = 'https://www.sanx.dev/contact'

export type LegalSection = { heading: string; paragraphs?: string[]; items?: string[] }
export type LegalDoc = { title: string; intro: string; sections: LegalSection[] }

export const TERMS: LegalDoc = {
  title: 'Terms of Service',
  intro:
    'These terms cover your use of SanX Academy (academy.sanx.dev), the free learning site run by SanX, a software studio in Isabela, Philippines. By creating an account or using the courses, you agree to them.',
  sections: [
    {
      heading: 'Your account',
      items: [
        'Give accurate details and keep your password private. You are responsible for what happens under your account.',
        'One account per person. Do not share an account or sign in as someone else.',
        'If you are under 18, use SanX Academy with the permission of a parent or guardian.',
      ],
    },
    {
      heading: 'The courses',
      items: [
        'Courses are free. Some lessons use outside tools (for example AI assistants, browsers or code editors) that have their own terms and, sometimes, limits or costs. Lessons name a free option wherever one exists.',
        'Courses marked "In production" are planned and have no release dates. We may update, reorder or retire lessons as the curriculum improves.',
        'Course videos, text, quizzes, worksheets and artwork belong to SanX. You may use them for your own learning, including practice files you download. Do not copy, re-upload, sell or redistribute them.',
      ],
    },
    {
      heading: 'Quizzes and certificates',
      items: [
        'A certificate records that you completed a course\'s lessons and passed its assessments. It is not an accredited qualification and does not promise a job or a skill level.',
        'Do your own work and do not publish quiz answers. We may withdraw a certificate that was earned dishonestly.',
        'Anyone with your certificate\'s verification link or ID can see that it is genuine, with your name, the course and the date.',
      ],
    },
    {
      heading: 'Acceptable use',
      items: [
        'Do not try to break, overload or get around the security of the site, or access other learners\' accounts or data.',
        'Do not upload anything unlawful, harmful or that you have no right to share (for example in notes or contributions).',
        'Do not scrape or bulk-download the site.',
      ],
    },
    {
      heading: 'Open-source software',
      paragraphs: [
        'SanX Academy is built on LearnHouse, open-source software licensed under the GNU Affero General Public License v3. You can get the source code of the version we run, including our changes, by contacting us; we will link it here once it is published.',
      ],
    },
    {
      heading: 'Availability and changes',
      paragraphs: [
        'We work to keep the academy running but cannot promise it will always be available or error-free. We may change these terms; when the change is significant, we will say so on the site or by email. Continuing to use the academy after a change means you accept it.',
      ],
    },
    {
      heading: 'Ending your account',
      paragraphs: [
        'You can stop using the academy and ask us to delete your account at any time. We may suspend or close an account that breaks these terms.',
      ],
    },
    {
      heading: 'Limits of responsibility',
      paragraphs: [
        'The courses are provided as they are, for learning. To the extent the law allows, SanX is not liable for indirect losses or for what you build or decide based on a lesson. Nothing here removes rights you have under Philippine consumer law.',
      ],
    },
    {
      heading: 'Law and contact',
      paragraphs: [
        'These terms are governed by the laws of the Republic of the Philippines. Questions? Contact us through the form on sanx.dev.',
      ],
    },
  ],
}

export const PRIVACY: LegalDoc = {
  title: 'Privacy Policy',
  intro:
    'This explains what SanX Academy (academy.sanx.dev), run by SanX, collects when you learn here, why, where it is kept, and your rights under the Philippine Data Privacy Act of 2012 (Republic Act No. 10173).',
  sections: [
    {
      heading: 'What we collect',
      items: [
        'Account: your name, username, email address and password (stored only as a one-way hash), plus anything you add to your profile, such as a photo or bio.',
        'Learning: the lessons you open and complete, your quiz answers and scores, notes you write in lessons, and certificates you earn (your name, the course, the date and a certificate ID).',
        'Technical: sign-in cookies that keep you logged in, and basic logs (such as IP address, browser and time) used to keep the site secure and working.',
      ],
    },
    {
      heading: 'Why we use it',
      items: [
        'To run your account, show your progress, grade quizzes and issue and verify certificates.',
        'To send account emails, such as verifying your address or resetting your password, and course messages you can turn off.',
        'To keep the site secure and to improve the courses, for example by seeing which lessons people finish.',
      ],
      paragraphs: ['We do not sell your data and we do not show ads.'],
    },
    {
      heading: 'Who can see it',
      items: [
        'You, and the SanX team that runs the academy.',
        'Anyone you give a certificate verification link or ID to: they see your name, the course and the date. Verification pages are not listed in search engines.',
        'Service providers that host the academy for us, under their own security and privacy terms: Supabase (database), Upstash (session storage), Cloudflare R2 (course files and uploads) and our email provider. Their servers may be outside the Philippines.',
      ],
    },
    {
      heading: 'How long we keep it',
      paragraphs: [
        'We keep your account and learning record while your account is open, so your progress and certificates stay available. When you ask us to delete your account, we delete your personal data within a reasonable time, except records we must keep by law. Technical logs are kept only as long as needed for security.',
      ],
    },
    {
      heading: 'Your rights',
      paragraphs: [
        'Under the Data Privacy Act you can ask to be informed about and to access your data, correct it, object to its use, have it deleted or blocked, and receive a copy in a portable format. You can also complain to the National Privacy Commission (privacy.gov.ph). Contact us through the form on sanx.dev to use any of these rights.',
      ],
    },
    {
      heading: 'Security',
      paragraphs: [
        'Lessons and files are only available to signed-in learners, passwords are hashed, and traffic is encrypted. No system is perfectly secure; if a breach affects your data, we will tell you and the National Privacy Commission as the law requires.',
      ],
    },
    {
      heading: 'Children',
      paragraphs: [
        'Learners under 18 should use SanX Academy with a parent or guardian\'s permission. If you believe a child\'s data was shared without it, contact us and we will delete it.',
      ],
    },
    {
      heading: 'Changes and contact',
      paragraphs: [
        'We will post changes here and update the date below; significant changes will also be announced on the site or by email. Questions or requests: contact us through the form on sanx.dev.',
      ],
    },
  ],
}
