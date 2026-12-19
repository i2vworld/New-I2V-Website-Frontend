import { Component } from 'react'
import { Link } from 'react-router-dom'
import { Button, ErrorState } from './ui'

const DEFAULT_TITLE = 'Something went wrong'
const DEFAULT_DESCRIPTION =
  'This section could not be displayed. You can try again or return to a safe page.'

export class AppErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('AppErrorBoundary caught an unexpected UI error.', error)

    if (import.meta.env.DEV) {
      console.error('Component stack:', info?.componentStack)
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false })
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    const {
      fullPage = false,
      homeHref = '/',
      homeLabel = 'Back to public site',
      title = DEFAULT_TITLE,
      description = DEFAULT_DESCRIPTION,
    } = this.props

    const Wrapper = fullPage ? 'main' : 'div'

    return (
      <Wrapper
        className={['error-boundary', fullPage ? 'error-boundary--full' : '']
          .filter(Boolean)
          .join(' ')}
      >
        <ErrorState
          eyebrow="UNEXPECTED ERROR"
          title={title}
          description={description}
          headingLevel={fullPage ? 1 : 2}
          onRetry={this.handleRetry}
          secondaryAction={
            <Button as={Link} to={homeHref} variant="secondary">
              {homeLabel}
            </Button>
          }
          ariaLive="assertive"
        />
      </Wrapper>
    )
  }
}
