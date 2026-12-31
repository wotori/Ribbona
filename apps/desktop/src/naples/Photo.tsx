const files = import.meta.glob<string>('./*.jpg', { eager: true, import: 'default' })

export function Photo({ frame }: { frame: number }) {
	return <img className="thumb" src={files['./' + frame + '.jpg']} draggable={false} alt="" />
}
