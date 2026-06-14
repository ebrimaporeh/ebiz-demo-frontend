export default function UserAvatar({ user, size = 32 }) {
  if (user?.avatar_url) {
    return (
      <img
        src={user.avatar_url}
        alt={user.name}
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
      />
    )
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
    : '?'

  const fontSize = size <= 28 ? 10 : size <= 36 ? 12 : 14

  return (
    <div
      className="rounded-full bg-accent/20 text-accent font-semibold flex items-center justify-center shrink-0 border border-accent/20"
      style={{ width: size, height: size, fontSize }}
    >
      {initials}
    </div>
  )
}
