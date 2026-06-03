import { NavigatorScreenParams } from '@react-navigation/native';
import { NormalizedArticle } from '../api/types';

/** Bottom tab routes. */
export type TabParamList = {
  Home: undefined;
  Explore: undefined;
  Bookmarks: undefined;
};

/** Root native stack — gates onboarding and owns the article drill-down. */
export type RootStackParamList = {
  Onboarding: undefined;
  Main: NavigatorScreenParams<TabParamList> | undefined;
  ArticleDetail: { article: NormalizedArticle };
};

declare global {
  // Makes navigation.navigate fully typed app-wide.
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
