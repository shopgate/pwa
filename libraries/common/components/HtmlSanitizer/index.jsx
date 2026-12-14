import React, { Component } from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { embeddedMedia, configuration } from '@shopgate/engage/core/collections';
import { CONFIGURATION_COLLECTION_KEY_UNIVERSAL_LINK_HANDLER } from '@shopgate/engage/core/constants';
import { logger } from '@shopgate/engage/core/helpers';
import SafeHtml from '@shopgate/engage/components/SafeHtml';
import EmbeddedMedia from '../EmbeddedMedia';
import parseHTML from '../../helpers/html/parseHTML';
import connect from './connector';

/**
 * Checks if a link is a universal link.
 * @param {string} link The link to check.
 * @returns {boolean} True if the link is a universal link, false otherwise.
 */
const isUniversalLink = link => link.startsWith('http://') || link.startsWith('https://');

/**
 * HtmlSanitizer component.
 */
class HtmlSanitizer extends Component {
  static propTypes = {
    navigate: PropTypes.func.isRequired,
    allowScripts: PropTypes.bool,
    children: PropTypes.string,
    className: PropTypes.string,
    comfortCookiesAccepted: PropTypes.bool,
    decode: PropTypes.bool,
    processStyles: PropTypes.bool,
    settings: PropTypes.shape(),
    statisticsCookiesAccepted: PropTypes.bool,
    wrapper: PropTypes.func,
  };

  static defaultProps = {
    allowScripts: false,
    children: '',
    className: '',
    decode: false,
    processStyles: false,
    settings: {},
    wrapper: EmbeddedMedia,
    comfortCookiesAccepted: false,
    statisticsCookiesAccepted: false,
  };

  /**
   * @param {Object} props The component props.
   */
  constructor(props) {
    super(props);

    this.htmlContainer = React.createRef();
    this.state = {
      openingLink: false,
    };
  }

  /**
   * Registers the event handler for when the user taps inside the html content.
   */
  componentDidMount() {
    embeddedMedia.add(this.htmlContainer.current);
  }

  /**
   * Only update if the HTML changed.
   * @param {Object} nextProps The next props for the component.
   * @return {boolean}
   */
  shouldComponentUpdate(nextProps) {
    return (
      nextProps.children !== this.props.children ||
      nextProps.comfortCookiesAccepted !== this.props.comfortCookiesAccepted ||
      nextProps.statisticsCookiesAccepted !== this.props.statisticsCookiesAccepted
    );
  }

  /**
   * Updates embedded media within the html container.
   */
  componentDidUpdate() {
    embeddedMedia.add(this.htmlContainer.current);
  }

  /**
   * Removes the event handler.
   */
  componentWillUnmount() {
    embeddedMedia.remove(this.htmlContainer.current);
  }

  /**
   * If the user tapped a link element, prevent the default behavior.
   * @param {Object} event The touchstart event.
   */
  handleClick = (event) => {
    // Prevent multiple clicks on links while the first one is still being processed.
    if (this.state.openingLink) {
      event.preventDefault();
      return;
    }

    const linkTag = event.target.closest('a');

    if (!linkTag) return;

    const href = linkTag.getAttribute('href');
    const target = linkTag.getAttribute('target') || '';

    if (!href) return;

    event.preventDefault();
    this.setState({ openingLink: true });

    /**
     * Runs async logic to open links to potentially resolve universal links.
     */
    const openLink = async () => {
      const universalLinkHandler = configuration.get(
        CONFIGURATION_COLLECTION_KEY_UNIVERSAL_LINK_HANDLER
      );

      let link = href;
      try {
        // If the universalLinkHandler is registered by an extension and the link looks like a
        // qualified URL, we try to resolve it as a universal link.
        if (typeof universalLinkHandler === 'function' && isUniversalLink(link)) {
          const {
            redirectLink = null,
            handled = false,
          } = await universalLinkHandler({ link }) ?? {};

          if (handled) {
            return;
          }

          if (redirectLink) {
            link = redirectLink;
          }
        }
      } finally {
        this.setState({ openingLink: false });
      }

      if (!link) {
        return;
      }

      if (this.props.settings.handleClick) {
        this.props.settings.handleClick(link, target);
      } else {
        this.props.navigate(link, target);
      }
    };

    openLink().catch(error => logger.error(error));
  };

  /**
   * Renders the component.
   * @returns {JSX}
   */
  render() {
    const cookieConsentSettings = {
      comfortCookiesAccepted: this.props.comfortCookiesAccepted,
      statisticsCookiesAccepted: this.props.statisticsCookiesAccepted,
    };

    const html = parseHTML(
      this.props.children,
      this.props.decode,
      this.props.settings,
      this.props.processStyles,
      cookieConsentSettings,
      this.props.allowScripts
    );

    const { wrapper: Wrapper } = this.props;

    return (
      <Wrapper cookieConsentSettings={cookieConsentSettings}>
        <SafeHtml
          profile={this.props.allowScripts ? 'trusted' : 'rich'}
          html={html}
          ref={this.htmlContainer}
          className={classNames(this.props.className, 'common__html-sanitizer')}
          onClickCapture={this.handleClick}
        />
      </Wrapper>
    );
  }
}

HtmlSanitizer.propTypes = {
  navigate: PropTypes.func.isRequired,
};

export default connect(HtmlSanitizer);
