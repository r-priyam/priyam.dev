import { RiGithubFill, RiLinkedinFill, RiTwitterXFill } from '@remixicon/react';

import { site } from '@/lib/site';

const social = [
	{ label: 'LinkedIn', href: site.social.linkedin, Icon: RiLinkedinFill },
	{ label: 'GitHub', href: site.social.github, Icon: RiGithubFill },
	{ label: 'X', href: site.social.x, Icon: RiTwitterXFill }
];

interface Props {
	className: string;
	linkClassName: string;
}

export function SocialLinks({ className, linkClassName }: Props) {
	return (
		<ul className={`flex flex-wrap ${className}`}>
			{social.map(({ label, href, Icon }) => (
				<li key={label}>
					<a
						href={href}
						rel="me"
						aria-label={label}
						title={label}
						className={`grid place-items-center rounded-full ${linkClassName}`}
					>
						<Icon className="size-6" aria-hidden="true" />
					</a>
				</li>
			))}
		</ul>
	);
}
