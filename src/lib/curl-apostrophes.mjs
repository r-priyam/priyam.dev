/** Remark plugin: posts are written with ' and shown with ’. Skips code and JSX attributes. */
export default function curlApostrophes() {
	return function curl(node) {
		if (node.type === 'text') node.value = node.value.replaceAll(/(?<=\w)'/g, '’');
		node.children?.forEach(curl);
	};
}
