import { GetUserProfileData, GetUserProfileVariables, GetMyPostsData, CreatePostData, CreatePostVariables, SendConnectionRequestData, SendConnectionRequestVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useGetUserProfile(vars: GetUserProfileVariables, options?: useDataConnectQueryOptions<GetUserProfileData>): UseDataConnectQueryResult<GetUserProfileData, GetUserProfileVariables>;
export function useGetUserProfile(dc: DataConnect, vars: GetUserProfileVariables, options?: useDataConnectQueryOptions<GetUserProfileData>): UseDataConnectQueryResult<GetUserProfileData, GetUserProfileVariables>;

export function useGetMyPosts(options?: useDataConnectQueryOptions<GetMyPostsData>): UseDataConnectQueryResult<GetMyPostsData, undefined>;
export function useGetMyPosts(dc: DataConnect, options?: useDataConnectQueryOptions<GetMyPostsData>): UseDataConnectQueryResult<GetMyPostsData, undefined>;

export function useCreatePost(options?: useDataConnectMutationOptions<CreatePostData, FirebaseError, CreatePostVariables>): UseDataConnectMutationResult<CreatePostData, CreatePostVariables>;
export function useCreatePost(dc: DataConnect, options?: useDataConnectMutationOptions<CreatePostData, FirebaseError, CreatePostVariables>): UseDataConnectMutationResult<CreatePostData, CreatePostVariables>;

export function useSendConnectionRequest(options?: useDataConnectMutationOptions<SendConnectionRequestData, FirebaseError, SendConnectionRequestVariables>): UseDataConnectMutationResult<SendConnectionRequestData, SendConnectionRequestVariables>;
export function useSendConnectionRequest(dc: DataConnect, options?: useDataConnectMutationOptions<SendConnectionRequestData, FirebaseError, SendConnectionRequestVariables>): UseDataConnectMutationResult<SendConnectionRequestData, SendConnectionRequestVariables>;
