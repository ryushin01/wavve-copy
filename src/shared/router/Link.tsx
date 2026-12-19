import type { ComponentProps, MouseEvent } from 'react'
import { navigate, toHref } from './location'

type LinkProps = Omit<ComponentProps<'a'>, 'href'> & { to: string }

// 실제 <a href>로 그리고 왼쪽 클릭만 가로챔. 수정 키·가운데 클릭(새 탭)은 브라우저 기본 동작을 둠
export function Link({ to, onClick, ...props }: LinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    event.preventDefault()
    navigate(to)
  }

  return <a href={toHref(to)} onClick={handleClick} {...props} />
}
