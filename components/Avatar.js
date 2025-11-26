export default function Avatar({ src, size=40 }){
  return <div style={{ width: size, height: size }} className="rounded-full bg-gray-200 overflow-hidden"><img src={src||'/default-avatar.png'} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
}
