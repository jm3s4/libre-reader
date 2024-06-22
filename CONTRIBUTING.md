# Welcome to the contributor's guide

Thanks for your interest in contributing to this project! Your help is much appreciated.

Before you start, consider taking a look at the [documentation](https://libre-reader.com). It gives you a good understanding of the project and can help you understand the context of your contributions.

## How to contribute

This project encourages contributions from the community. You can contribute in the following areas:

### Feedback

Help make the project better by sharing your ideas. Start a conversation by opening a [feature request issue](https://github.com/jm2097/libre-reader/issues/new?assignees=&labels=enhancement&projects=&template=feature-request.yaml&title=%5BFeature%5D%3A+).

### Documentation

Help improve the project’s documentation. Small changes like fixing a typo or a broken link can be submitted directly as a PR. For bigger changes, start a discussion by opening a [documentation issue](https://github.com/jm2097/libre-reader/issues/new?assignees=&labels=documentation&projects=&template=documentation.yaml&title=%5BDocs%5D%3A+).

### Bug discovery

Help improve the project’s stability by identifying and reporting bugs. Before flagging an issue, [ensure it hasn't already been addressed](https://github.com/jm2097/libre-reader/issues). If no one else has reported it, you can either fix it yourself or leave it for others to fix.

## Contribution workflow

Here’s how the contribution process works:

1. **Start an Issue**: Users start new issues for various reasons such as reporting bugs or proposing changes.
2. **Review and labeling**: The maintainers review the new issues and label them as follows:
     - `duplicate`: Issues that duplicate another and require consolidation.
     - `blocked`: Issues impeded by dependencies or external factors.
     - `needs owner`: Issues ready for work, awaiting volunteer contribution.
     - `needs revision`: Issues lacking necessary information or clarity.
     - `under review`: Issues pending further discussion or decision-making.
     - `wontfix`: Issues falling outside the project's scope and not planned for resolution.
     - `breaking change`: Issues that introduce significant alterations to the project's codebase or functionality, potentially breaking backward compatibility or requiring substantial reworking of existing implementations.
3. **Volunteer**: You or other volunteers can express interest in resolving issues by offering solutions or volunteering for ownership.
4. **Assignment**: The maintainers assign issues to volunteers, making them the issue’s "owner".
5. **Pull request submission**: The issue owner submits a pull request with the proposed changes to resolve the issue.
6. **Review and merge**: The maintainers review the pull request, provide feedback if necessary, and merge it into the main repository upon approval.

## Good first issues

If you’re new to the codebase, consider starting with issues labeled as [good first issue](https://github.com/jm2097/libre-reader/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+-label%3A%22blocked+by+upstream%22). These issues are relatively straightforward to work on. Before you start, make sure there’s no existing PR for the issue and that it hasn’t been assigned to anyone yet. Once you’ve found an issue you’d like to work on, notify the maintainers by commenting on the issue. This ensures proper coordination and prevents duplicate efforts.

## Changesets workflow

This project uses [Changesets](https://github.com/changesets/changesets) for package versioning. Here’s how it works:

1. **Make adjustments**: Make all necessary adjustments to the feature you are working on.
2. **Generate Changesets**: Use `bun changeset` to generate a new changeset. Remember to classify changesets introducing new features as `minor`, and those fixing bugs as `patch`.
3. **Commit with Changeset**: Make a commit that includes all relevant adjustments and the generated changeset.
4. **Submit a pull request**: Once the commit is ready, submit a pull request to integrate your changes.

## License

By contributing to this project, you agree to license your contributions under the project’s [license](./LICENSE).
