import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface Comment_Key {
  id: UUIDString;
  __typename?: 'Comment_Key';
}

export interface Connection_Key {
  user1Id: UUIDString;
  user2Id: UUIDString;
  __typename?: 'Connection_Key';
}

export interface CreatePostData {
  post: Post_Key;
}

export interface CreatePostVariables {
  content: string;
  mediaUrl?: string | null;
  visibility?: string | null;
}

export interface GetMyPostsData {
  posts: ({
    id: UUIDString;
    content: string;
    mediaUrl?: string | null;
    createdAt: TimestampString;
    visibility?: string | null;
    author?: {
      id: UUIDString;
      username: string;
      displayName?: string | null;
    } & User_Key;
      likes_on_post: ({
        id: UUIDString;
      } & Like_Key)[];
        comments_on_post: ({
          id: UUIDString;
        } & Comment_Key)[];
  } & Post_Key)[];
}

export interface GetUserProfileData {
  user?: {
    id: UUIDString;
    username: string;
    displayName?: string | null;
    profilePictureUrl?: string | null;
    bio?: string | null;
    createdAt: TimestampString;
  } & User_Key;
}

export interface GetUserProfileVariables {
  id: UUIDString;
}

export interface Like_Key {
  id: UUIDString;
  __typename?: 'Like_Key';
}

export interface Post_Key {
  id: UUIDString;
  __typename?: 'Post_Key';
}

export interface SendConnectionRequestData {
  connection: Connection_Key;
}

export interface SendConnectionRequestVariables {
  user2Id: UUIDString;
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface GetUserProfileRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetUserProfileVariables): QueryRef<GetUserProfileData, GetUserProfileVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetUserProfileVariables): QueryRef<GetUserProfileData, GetUserProfileVariables>;
  operationName: string;
}
export const getUserProfileRef: GetUserProfileRef;

export function getUserProfile(vars: GetUserProfileVariables): QueryPromise<GetUserProfileData, GetUserProfileVariables>;
export function getUserProfile(dc: DataConnect, vars: GetUserProfileVariables): QueryPromise<GetUserProfileData, GetUserProfileVariables>;

interface GetMyPostsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMyPostsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetMyPostsData, undefined>;
  operationName: string;
}
export const getMyPostsRef: GetMyPostsRef;

export function getMyPosts(): QueryPromise<GetMyPostsData, undefined>;
export function getMyPosts(dc: DataConnect): QueryPromise<GetMyPostsData, undefined>;

interface CreatePostRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreatePostVariables): MutationRef<CreatePostData, CreatePostVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreatePostVariables): MutationRef<CreatePostData, CreatePostVariables>;
  operationName: string;
}
export const createPostRef: CreatePostRef;

export function createPost(vars: CreatePostVariables): MutationPromise<CreatePostData, CreatePostVariables>;
export function createPost(dc: DataConnect, vars: CreatePostVariables): MutationPromise<CreatePostData, CreatePostVariables>;

interface SendConnectionRequestRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: SendConnectionRequestVariables): MutationRef<SendConnectionRequestData, SendConnectionRequestVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: SendConnectionRequestVariables): MutationRef<SendConnectionRequestData, SendConnectionRequestVariables>;
  operationName: string;
}
export const sendConnectionRequestRef: SendConnectionRequestRef;

export function sendConnectionRequest(vars: SendConnectionRequestVariables): MutationPromise<SendConnectionRequestData, SendConnectionRequestVariables>;
export function sendConnectionRequest(dc: DataConnect, vars: SendConnectionRequestVariables): MutationPromise<SendConnectionRequestData, SendConnectionRequestVariables>;

