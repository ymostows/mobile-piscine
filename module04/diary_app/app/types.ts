export type DiaryEntry = {
  id: string;
  title: string;
  text: string;
  icon: string;
  date: string;
  useremail: string;
};

export type RootStackParamList = {
  Login: undefined;
  Diary: undefined;
  Entry: { entry?: DiaryEntry };
};
